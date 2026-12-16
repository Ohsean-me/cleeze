import SwiftUI
import UIKit

/// The bead board and the shelf, drawn natively with Core Graphics (a port of the web game's drawGrid / tray / fly code).
final class BoardView: UIView {
    weak var game: Game?
    private var link: CADisplayLink?
    private var lastLook = ""

    override init(frame: CGRect) {
        super.init(frame: frame)
        isMultipleTouchEnabled = true
        isOpaque = false
        backgroundColor = .clear
        contentMode = .redraw
        NotificationCenter.default.addObserver(forName: .cleezeZoomToggle, object: nil, queue: .main) { [weak self] _ in self?.zoomToggle() }
    }
    required init?(coder: NSCoder) { fatalError() }

    // MARK: layout
    static let gapToShelf: CGFloat = 8
    struct ShelfM { var slot: CGFloat; var trayH: CGFloat; var secH: CGFloat }
    /// shelf: panel padding 6, tray padding 5, 12 columns x 6 rows with 2 pt gaps, footer 40
    static func shelf(width W: CGFloat) -> ShelfM {
        let slot = floor((W - 12 - 10 - 22) / 12 * 100) / 100
        let trayH = 10 + slot * 6 + 10
        return ShelfM(slot: slot, trayH: trayH, secH: 6 + trayH + 40 + 6)
    }
    var shelfM: ShelfM { BoardView.shelf(width: bounds.width) }
    var boardRect: CGRect { CGRect(x: 0, y: 0, width: bounds.width, height: max(40, bounds.height - shelfM.secH - 5 - BoardView.gapToShelf)) }
    var secRect: CGRect { let m = shelfM; return CGRect(x: 0, y: bounds.height - m.secH - 5, width: bounds.width, height: m.secH) }
    var trayRect: CGRect { let s = secRect; return CGRect(x: s.minX + 6, y: s.minY + 6, width: s.width - 12, height: shelfM.trayH) }
    func slotRect(_ k: Int) -> CGRect {
        let t = trayRect, s = shelfM.slot, col = k % 12, row = k / 12
        return CGRect(x: t.minX + 5 + CGFloat(col) * (s + 2), y: t.minY + 5 + CGFloat(row) * (s + 2), width: s, height: s)
    }

    var baseC: CGFloat {
        guard let s = game?.S else { return 10 }
        let b = boardRect
        return min(b.width / CGFloat(s.w), b.height / CGFloat(s.h))
    }
    func clampView() {
        guard let g = game, let s = g.S else { return }
        let b = boardRect
        g.view.z = min(4, max(1, g.view.z))
        let bw = baseC * CGFloat(s.w) * g.view.z, bh = baseC * CGFloat(s.h) * g.view.z
        g.view.x = bw <= b.width ? (b.width - bw) / 2 : min(0, max(b.width - bw, g.view.x))
        g.view.y = bh <= b.height ? (b.height - bh) / 2 : min(0, max(b.height - bh, g.view.y))
    }
    func cellRect(_ i: Int) -> CGRect {
        guard let g = game, let s = g.S else { return .zero }
        let c = baseC * g.view.z
        return CGRect(x: g.view.x + CGFloat(i % s.w) * c + c * 0.05, y: g.view.y + CGFloat(i / s.w) * c + c * 0.05, width: c * 0.9, height: c * 0.9)
    }
    func spotRect(_ p: Spot) -> CGRect { switch p { case .cell(let i): return cellRect(i); case .slot(let k): return slotRect(k) } }

    func zoomAt(_ z: CGFloat, _ px: CGFloat, _ py: CGFloat) {
        guard let g = game else { return }
        let k = z / g.view.z
        g.view.x = px - (px - g.view.x) * k; g.view.y = py - (py - g.view.y) * k; g.view.z = z
        clampView(); setNeedsDisplay()
        NotificationCenter.default.post(name: .cleezeZoom, object: g.view.z > 1.05)
    }
    func zoomToggle() { guard let g = game else { return }; let b = boardRect; zoomAt(g.view.z > 1.05 ? 1 : 2.2, b.width / 2, b.height / 2) }
    func zoomHome(ms: Double = 650) {
        guard let g = game, g.view.z > 1.01 else { return }
        let z0 = g.view.z, x0 = g.view.x, y0 = g.view.y, t0 = now()
        g.view = (1, 0, 0); clampView()
        let x1 = g.view.x, y1 = g.view.y
        zoomAnim = { [weak self] in
            let t = min(1, (now() - t0) / ms), e = CGFloat(1 - pow(1 - t, 3))
            g.view.z = z0 + (1 - z0) * e; g.view.x = x0 + (x1 - x0) * e; g.view.y = y0 + (y1 - y0) * e
            if t >= 1 { self?.zoomAnim = nil; self?.clampView(); NotificationCenter.default.post(name: .cleezeZoom, object: false) }
        }
        kick()
    }
    private var zoomAnim: (() -> Void)?

    // MARK: animation loop
    func kick() {
        setNeedsDisplay()
        if link == nil {
            let l = CADisplayLink(target: self, selector: #selector(step))
            l.add(to: .main, forMode: .common)
            link = l
        }
    }
    @objc private func step() {
        guard let g = game else { link?.invalidate(); link = nil; return }
        let t = now()
        zoomAnim?()
        g.shines = g.shines.filter { sh in t - sh.t0 < Double(((g.S?.w ?? 0) + (g.S?.h ?? 0)) * 22) + 600 }
        g.anims = g.anims.filter { t - $0.value.t0 <= $0.value.d + 300 }
        g.flies = g.flies.filter { t - $0.t0 < 340 }
        g.trayArrive = g.trayArrive.filter { t - $0.value < 400 }
        setNeedsDisplay()
        let selAnim = g.sel.map { t - $0.t0 < 480 } ?? false
        if g.anims.isEmpty && g.shines.isEmpty && g.flies.isEmpty && g.trayArrive.isEmpty && !selAnim && zoomAnim == nil && t - g.trayShake > 400 && g.trayVis.isEmpty {
            link?.invalidate(); link = nil
        }
    }

    // MARK: touch: one finger = tap (or pan when zoomed in), two fingers = pinch
    private enum Gest { case tap(CGPoint, CGFloat, CGFloat), pan(CGPoint, CGFloat, CGFloat), pinch(CGFloat, CGFloat, CGPoint, CGFloat, CGFloat), lock }
    private var gest: Gest?
    private var touchesNow: [UITouch] = []

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let g = game, g.S != nil else { return }
        Sound.shared.start()
        for t in touches where !touchesNow.contains(t) { touchesNow.append(t) }
        if touchesNow.count == 1 {
            gest = .tap(touchesNow[0].location(in: self), g.view.x, g.view.y)
        } else if touchesNow.count >= 2 {
            let a = touchesNow[0].location(in: self), b = touchesNow[1].location(in: self)
            gest = .pinch(max(1, hypot(a.x - b.x, a.y - b.y)), g.view.z, CGPoint(x: (a.x + b.x) / 2, y: (a.y + b.y) / 2), g.view.x, g.view.y)
        }
    }
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let g = game, let ge = gest else { return }
        switch ge {
        case .pinch(let d0, let z0, let m0, let vx, let vy):
            guard touchesNow.count >= 2 else { return }
            let a = touchesNow[0].location(in: self), b = touchesNow[1].location(in: self)
            let d = hypot(a.x - b.x, a.y - b.y), m = CGPoint(x: (a.x + b.x) / 2, y: (a.y + b.y) / 2)
            let z = min(4, max(1, z0 * d / d0)), k = z / z0
            g.view.z = z; g.view.x = m.x - (m0.x - vx) * k; g.view.y = m.y - (m0.y - vy) * k
            clampView(); setNeedsDisplay()
            NotificationCenter.default.post(name: .cleezeZoom, object: g.view.z > 1.05)
        case .tap(let p0, let vx, let vy):
            guard let t = touchesNow.first else { return }
            let p = t.location(in: self)
            if g.view.z > 1.01 && hypot(p.x - p0.x, p.y - p0.y) > 10 && boardRect.contains(p0) { gest = .pan(p0, vx, vy) }
        case .pan(let p0, let vx, let vy):
            guard let t = touchesNow.first else { return }
            let p = t.location(in: self)
            g.view.x = vx + p.x - p0.x; g.view.y = vy + p.y - p0.y
            clampView(); setNeedsDisplay()
        case .lock: break
        }
    }
    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) { end(touches, cancelled: false) }
    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) { end(touches, cancelled: true) }
    private func end(_ touches: Set<UITouch>, cancelled: Bool) {
        if !cancelled, case .tap(let p0, _, _)? = gest, let t = touches.first, touchesNow.count == 1 {
            let p = t.location(in: self)
            if hypot(p.x - p0.x, p.y - p0.y) <= 10 { handleTap(p0) }
        }
        touchesNow.removeAll { touches.contains($0) }
        if touchesNow.isEmpty { gest = nil } else if case .pinch? = gest { gest = .lock }
    }
    private func handleTap(_ p: CGPoint) {
        guard let g = game, let s = g.S else { return }
        if boardRect.contains(p) {
            let c = baseC * g.view.z
            g.playAt(fx: (p.x - g.view.x) / c, fy: (p.y - g.view.y) / c, c: c)
        } else if !s.finished && trayRect.contains(p) {
            var hit: Int? = nil
            for k in 0..<s.tray.count where slotRect(k).insetBy(dx: -1, dy: -1).contains(p) { hit = k; break }
            if let k = hit, g.trayVisible(k) >= 0 { g.trayTap(k) } else { g.trayTap(nil) }
        }
        kick()
    }

    // MARK: drawing
    override func layoutSubviews() { super.layoutSubviews(); clampView(); setNeedsDisplay() }

    override func draw(_ rect: CGRect) {
        guard let g = game, let s = g.S, let ctx = UIGraphicsGetCurrentContext() else { return }
        let look = g.look
        clampView()
        ctx.saveGState()
        ctx.clip(to: boardRect)
        drawBoard(ctx, g, s, look)
        ctx.restoreGState()
        if !s.finished { drawShelf(ctx, g, s, look) }
        drawFlies(ctx, g)
    }

    private func sockShape(_ st: String, _ color: UIColor, _ x: CGFloat, _ y: CGFloat, _ R: CGFloat) {
        guard let m = GameData.shared.mask(st, color) else { return }
        let sz = GameData.spriteSize / GameData.spriteR * R
        m.draw(in: CGRect(x: x - sz / 2, y: y - sz / 2, width: sz, height: sz))
    }
    private func beadImg(_ g: Game, _ ci: Int, placed: Bool) -> UIImage? {
        let D = GameData.shared
        if placed && g.placedLook != "off" { return D.bead(g.style, ci, placed: g.placedLook) }
        return D.bead(g.style, ci)
    }

    /// empty keycap spot: pale socket + a big stem in the exact answer colour (p: 0 = up, 1 = pushed down)
    static func drawSwitch(_ ctx: CGContext, _ x: CGFloat, _ y: CGFloat, _ r: CGFloat, _ k: Int, _ p: CGFloat = 0) {
        let a = r * 0.8, q = a * 0.22, dy = a * 0.14 * p, sy = 1 - 0.1 * p
        let h = GameData.shared.palColor[k]
        ctx.saveGState()
        ctx.translateBy(x: x, y: y + dy); ctx.scaleBy(x: 1, y: sy)
        let base = UIBezierPath(roundedRect: CGRect(x: -a, y: -a, width: a * 2, height: a * 2), cornerRadius: q)
        UIColor(white: 1, alpha: 0.55).setFill(); base.fill()
        UIColor(white: 0, alpha: 0.18).setStroke(); base.lineWidth = max(1, r * 0.05); base.stroke()
        let L = a * 1.15 * (1 - 0.2 * p), T = a * 0.46
        let cross = UIBezierPath(rect: CGRect(x: -T / 2, y: -L / 2, width: T, height: L))
        cross.append(UIBezierPath(rect: CGRect(x: -L / 2, y: -T / 2, width: L, height: T)))
        h.shade(-0.5).setStroke(); cross.lineWidth = max(1.5, r * 0.11); cross.stroke()
        h.setFill(); cross.fill()
        ctx.restoreGState()
    }

    private func drawBoard(_ ctx: CGContext, _ g: Game, _ s: Board, _ look: Look) {
        let D = GameData.shared
        let sc = contentScaleFactor, c0 = baseC, c = c0 * g.view.z, vx = g.view.x, vy = g.view.y, W = boardRect.width, H = boardRect.height
        let ex = { (k: Int) -> CGFloat in (round((vx + CGFloat(k) * c) * sc)) / sc }
        let ey = { (k: Int) -> CGFloat in (round((vy + CGFloat(k) * c) * sc)) / sc }
        // background picture: flat colour fields, same colours merge, no lines
        for y in 0..<s.h {
            let Y0 = ey(y), Y1 = ey(y + 1)
            if Y1 < 0 || Y0 > H { continue }
            var x = 0
            while x < s.w {
                let k = s.tgt[y * s.w + x]; var e = x + 1
                while e < s.w && s.tgt[y * s.w + e] == k { e += 1 }
                if k >= 0 { ctx.setFillColor(D.bgc[k].cgColor); ctx.fill(CGRect(x: ex(x), y: Y0, width: ex(e) - ex(x), height: Y1 - Y0)) }
                x = e
            }
        }
        let t = now(), r = c * 0.43, kc = g.isKC, pud = g.fam == "pud"
        let selSet: Set<Int>? = (g.sel?.src == "board") ? Set(g.sel!.idx) : nil
        for i in 0..<s.cur.count {
            let x = i % s.w, y = i / s.w
            let cx = round((vx + CGFloat(x) * c + c / 2) * sc) / sc, cy = round((vy + CGFloat(y) * c + c / 2) * sc) / sc
            if cx < -c || cy < -c || cx > W + c || cy > H + c { continue }
            if s.tgt[i] < 0 { continue }
            let ci = s.cur[i], an = g.anims[i]
            var scl: CGFloat = 1, ox: CGFloat = 0, kx: CGFloat = 1, ky: CGFloat = 1, kd: CGFloat = 0, pw: CGFloat = 0, pt: CGFloat = 0
            if let an = an {
                let tt = (t - an.t0) / an.d
                if tt < 0 { scl = 0 } else if tt < 1 {
                    if an.type == "pop" && kc {
                        if tt < 0.4 { let e = CGFloat((tt / 0.4) * (tt / 0.4)); kd = -c * 0.6 * (1 - e); scl = 1.14 - 0.1 * e }
                        else if tt < 0.55 { scl = 1.04 }
                        else if tt < 0.72 { let e = CGFloat((tt - 0.55) / 0.17); scl = 1.02; ky = 1 - 0.15 * sin(e * .pi / 2); kx = 1 + 0.05 * sin(e * .pi / 2) }
                        else { let e = CGFloat((tt - 0.72) / 0.28); ky = 0.85 + 0.15 * e + 0.05 * sin(e * .pi); kx = 1.05 - 0.05 * e }
                    } else if an.type == "pop" && pud {
                        let T = tt * an.d / 300
                        scl = T >= 1 ? 1 : T < 0.6 ? CGFloat(1.1 * T / 0.6) : CGFloat(1.1 - 0.1 * (T - 0.6) / 0.4)
                        if T > 0.4 { let w = (T - 0.4) / (an.d / 300 - 0.4); pw = CGFloat(0.055 * pow(1 - w, 1.6)); pt = CGFloat(w * .pi * 5) }
                    } else if an.type == "pop" { scl = tt < 0.6 ? CGFloat(1.3 * tt / 0.6) : CGFloat(1.3 - 0.3 * (tt - 0.6) / 0.4) }
                    else if an.type == "wob" { scl = 1 + 0.15 * sin(CGFloat(tt) * .pi) }
                    else if an.type == "shake" { ox = sin(CGFloat(tt) * 30) * c * 0.12 * (1 - CGFloat(tt)) }
                }
                if an.type == "ghost" && t < an.t0 + an.d, an.c >= 0, let sp = D.bead(g.style, an.c) {
                    ctx.setFillColor(UIColor(red: 60 / 255, green: 20 / 255, blue: 45 / 255, alpha: 0.22).cgColor)
                    ctx.fillEllipse(in: CGRect(x: cx - r * 0.8, y: cy + c * 0.2 - r * 0.35, width: r * 1.6, height: r * 0.7))
                    let sz = (r * 2.2 + 1) * 1.16
                    sp.draw(in: CGRect(x: cx - sz / 2, y: cy - sz / 2 - c * 0.1, width: sz, height: sz))
                    continue
                }
            }
            if ci < 0 || scl == 0 {   // empty spot: a recessed socket in the background colour
                let k = s.tgt[i], X = cx + ox
                if kc { BoardView.drawSwitch(ctx, X, cy, r, k); continue }
                sockShape(g.style, D.sock[k], X, cy, r * 1.02)
                ctx.saveGState(); ctx.setAlpha(0.55)
                sockShape(g.style, D.bgc[k], X, cy + c * 0.035, r * 0.86)
                ctx.restoreGState()
                continue
            }
            if let an = an, an.type == "pop", kc {
                let tt = (t - an.t0) / an.d
                if tt >= 0 && tt < 0.75 { BoardView.drawSwitch(ctx, cx, cy, r, s.tgt[i], CGFloat(tt < 0.3 ? 0 : tt < 0.55 ? (tt - 0.3) / 0.25 : max(0, 1 - (tt - 0.55) / 0.2))) }
            }
            var oy: CGFloat = 0
            if let ss = selSet, ss.contains(i), let se = g.sel {
                let p = CGFloat(min(1, (t - se.t0) / 380)), b = 1 + 2.7 * pow(p - 1, 3) + 1.7 * pow(p - 1, 2)
                scl *= 1 + 0.16 * b; oy = -c * 0.1 * b
                ctx.setFillColor(UIColor(red: 60 / 255, green: 20 / 255, blue: 45 / 255, alpha: 0.22).cgColor)
                ctx.fillEllipse(in: CGRect(x: cx - r * 0.8, y: cy + c * 0.2 - r * 0.35, width: r * 1.6, height: r * 0.7))
            }
            let placed = ci == s.tgt[i] && !(an?.type == "pop")
            guard let sp = beadImg(g, ci, placed: placed) else { continue }
            let sz = (r * 2.2 + 1) * scl, dw = sz * kx, dh = sz * ky
            if pw > 0, let cg = sp.cgImage {
                // pudding wobble: 8 horizontal slices sway side to side, more at the top
                let n = 8, y0 = cy + sz / 2 - dh + oy + kd
                for q in 0..<n {
                    let hh = 1 - (CGFloat(q) + 0.5) / CGFloat(n), dx = pw * c * sin(pt - hh * 2.2) * hh * 1.6
                    let srcR = CGRect(x: 0, y: CGFloat(cg.height) * CGFloat(q) / CGFloat(n), width: CGFloat(cg.width), height: CGFloat(cg.height) / CGFloat(n))
                    if let part = cg.cropping(to: srcR) {
                        UIImage(cgImage: part).draw(in: CGRect(x: cx - dw / 2 + ox + dx, y: y0 + dh * CGFloat(q) / CGFloat(n), width: dw, height: dh / CGFloat(n) + 0.6))
                    }
                }
            } else {
                sp.draw(in: CGRect(x: cx - dw / 2 + ox, y: cy + sz / 2 - dh + oy + kd, width: dw, height: dh))
            }
            for sh in g.shines where s.tgt[i] == sh.c {
                let tt = (t - sh.t0 - Double(x + y) * 22) / 520
                if tt <= 0 || tt >= 1 { continue }
                let a = CGFloat(sin(tt * .pi))
                let cols = [UIColor(white: 1, alpha: 0.85 * a).cgColor, UIColor(red: 1, green: 250 / 255, blue: 220 / 255, alpha: 0.35 * a).cgColor, UIColor(white: 1, alpha: 0).cgColor]
                if let gr = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: cols as CFArray, locations: [0, 0.6, 1]) {
                    ctx.saveGState(); ctx.clip(to: CGRect(x: cx - c, y: cy - c, width: c * 2, height: c * 2))
                    ctx.drawRadialGradient(gr, startCenter: CGPoint(x: cx, y: cy), startRadius: 0, endCenter: CGPoint(x: cx, y: cy), endRadius: c * 0.75, options: [])
                    ctx.restoreGState()
                }
                if (x * 7 + y * 13) % 5 == 0 { sparkle(ctx, cx, cy, c * 0.38 * a, 0.22, UIColor(white: 1, alpha: a)) }
            }
            if let an = an, an.type == "pop", !kc {
                let tt = (t - an.t0) / 480
                if tt > 0 && tt < 1 {
                    ctx.saveGState(); ctx.setAlpha(CGFloat(1 - tt)); ctx.setFillColor(D.palColor[ci].cgColor)
                    for k in 0..<6 {
                        let a = CGFloat(k) / 6 * .pi * 2 + 0.3, d = c * (0.5 + CGFloat(tt) * 0.7), rr = c * 0.08 * CGFloat(1 - tt) + 0.5
                        ctx.fillEllipse(in: CGRect(x: cx + cos(a) * d - rr, y: cy + sin(a) * d - rr, width: rr * 2, height: rr * 2))
                    }
                    ctx.restoreGState()
                }
            }
        }
    }

    private func sparkle(_ ctx: CGContext, _ cx: CGFloat, _ cy: CGFloat, _ s: CGFloat, _ w: CGFloat, _ col: UIColor) {
        let p = UIBezierPath()
        p.move(to: CGPoint(x: cx, y: cy - s)); p.addLine(to: CGPoint(x: cx + s * w, y: cy - s * w)); p.addLine(to: CGPoint(x: cx + s, y: cy))
        p.addLine(to: CGPoint(x: cx + s * w, y: cy + s * w)); p.addLine(to: CGPoint(x: cx, y: cy + s)); p.addLine(to: CGPoint(x: cx - s * w, y: cy + s * w))
        p.addLine(to: CGPoint(x: cx - s, y: cy)); p.addLine(to: CGPoint(x: cx - s * w, y: cy - s * w)); p.close()
        col.setFill(); p.fill()
    }

    // MARK: shelf
    private func drawShelf(_ ctx: CGContext, _ g: Game, _ s: Board, _ look: Look) {
        let D = GameData.shared
        var sec = secRect
        let t = now()
        if t - g.trayShake < 350 { let p = (t - g.trayShake) / 350; sec.origin.x += CGFloat(p < 0.25 ? -6 * p / 0.25 : p < 0.75 ? -6 + 12 * (p - 0.25) / 0.5 : 6 - 6 * (p - 0.75) / 0.25) }
        // panel + its bottom "shadow" line
        var panel = look.panel, shadow = look.line, trayBg: UIColor? = look.slot
        switch g.shelf {
        case "wood": panel = UIColor(hex: "#c98f5e"); shadow = UIColor(hex: "#8a5a33"); trayBg = nil
        case "candy": shadow = look.line; trayBg = UIColor(hex: "#fff4f8")
        case "starry": panel = UIColor(hex: "#2b2a5c"); shadow = UIColor(hex: "#191838"); trayBg = nil
        case "cloud": panel = UIColor(hex: "#dff1ff"); shadow = UIColor(hex: "#a9d4f5"); trayBg = nil
        case "gingham": panel = .white; trayBg = nil
        default: break
        }
        let pp = UIBezierPath(roundedRect: sec.offsetBy(dx: 0, dy: 5), cornerRadius: 20); shadow.setFill(); pp.fill()
        let pb = UIBezierPath(roundedRect: sec, cornerRadius: 20)
        if g.shelf == "candy" {
            ctx.saveGState(); pb.addClip()
            UIColor(hex: "#fff").setFill(); UIRectFill(sec)
            UIColor(hex: "#ffd0e1").setFill()
            var k: CGFloat = -sec.height
            while k < sec.width + sec.height { let st = UIBezierPath(); st.move(to: CGPoint(x: sec.minX + k, y: sec.minY)); st.addLine(to: CGPoint(x: sec.minX + k + 10 * 1.414, y: sec.minY)); st.addLine(to: CGPoint(x: sec.minX + k + 10 * 1.414 + sec.height, y: sec.maxY)); st.addLine(to: CGPoint(x: sec.minX + k + sec.height, y: sec.maxY)); st.close(); st.fill(); k += 20 * 1.414 }
            ctx.restoreGState()
        } else { panel.setFill(); pb.fill() }
        var tr = trayRect; tr.origin.x = sec.minX + 6
        let tp = UIBezierPath(roundedRect: tr, cornerRadius: 14)
        ctx.saveGState(); tp.addClip()
        if let b = trayBg { b.setFill(); UIRectFill(tr) }
        switch g.shelf {
        case "wood":
            UIColor(hex: "#e7b98a").setFill(); UIRectFill(tr)
            UIColor(hex: "#ddae7d").setFill(); var x = tr.minX + 22; while x < tr.maxX { UIRectFill(CGRect(x: x, y: tr.minY, width: 2, height: tr.height)); x += 24 }
        case "starry":
            UIColor(hex: "#3a3973").setFill(); UIRectFill(tr)
            for (col, off) in [(UIColor.white, CGFloat(0)), (UIColor(hex: "#ffe27a"), CGFloat(11))] {
                col.setFill(); var y = tr.minY + off; while y < tr.maxY { var x = tr.minX + off; while x < tr.maxX { UIBezierPath(ovalIn: CGRect(x: x + 10, y: y + 10, width: 2.4, height: 2.4)).fill(); x += 22 }; y += 22 }
            }
        case "cloud":
            UIColor(hex: "#eef8ff").setFill(); UIRectFill(tr); UIColor.white.setFill()
            UIBezierPath(ovalIn: CGRect(x: tr.minX + tr.width * 0.2 - 18, y: tr.minY + tr.height * 0.3 - 18, width: 36, height: 36)).fill()
            UIBezierPath(ovalIn: CGRect(x: tr.minX + tr.width * 0.7 - 24, y: tr.minY + tr.height * 0.7 - 24, width: 48, height: 48)).fill()
        case "gingham":
            UIColor.white.setFill(); UIRectFill(tr)
            UIColor(red: 1, green: 120 / 255, blue: 140 / 255, alpha: 0.25).setFill()
            var y = tr.minY; while y < tr.maxY { UIRectFill(CGRect(x: tr.minX, y: y, width: tr.width, height: 8)); y += 16 }
            var x = tr.minX; while x < tr.maxX { UIRectFill(CGRect(x: x, y: tr.minY, width: 8, height: tr.height)); x += 16 }
        default: break
        }
        ctx.restoreGState()
        // slots
        let selTray: Set<Int> = g.sel?.src == "tray" ? Set(g.sel!.idx) : []
        let dx = sec.minX - secRect.minX
        for k in 0..<MAXSLOTS {
            let rr = slotRect(k).offsetBy(dx: dx, dy: 0)
            if k >= s.tray.count {
                let p = UIBezierPath(ovalIn: rr.insetBy(dx: 2, dy: 2)); p.lineWidth = 2; p.setLineDash([4, 3], count: 2, phase: 0)
                look.line.setStroke(); p.stroke(); continue
            }
            sockShape(g.style, look.slotHole, rr.midX, rr.midY, rr.width * (D.isKC(g.style) ? 27 : 29) / 64)
            var c = g.trayVisible(k), up = false
            if let v = g.trayVis[k], t < v.until, v.kind == "ghost" { c = v.c; up = true } else if c >= 0 && selTray.contains(k) { up = true }
            if c < 0 { continue }
            guard let img = D.bead(g.style, c) else { continue }
            var sx: CGFloat = 1, sy: CGFloat = 1, ty: CGFloat = 0
            if let ta = g.trayArrive[k], t >= ta, t - ta < 320 {
                let p = (t - ta) / 320
                let kf: [(Double, CGFloat, CGFloat)] = [(0, 0, 0), (0.55, 1.3, 1.15), (0.75, 0.9, 1.05), (1, 1, 1)]
                (sx, sy) = interp(kf, 1 - pow(1 - p, 2))
            }
            if up {
                let st = g.sel?.t0 ?? (g.trayVis[k].map { $0.until - 450 } ?? t)
                let p = min(1, (t - st) / 450)
                let kf: [(Double, CGFloat, CGFloat, CGFloat)] = [(0, 1, 1, 0), (0.5, 1.2, 1.08, -5), (0.75, 1.08, 1.14, -2), (1, 1.12, 1.12, -3)]
                (sx, sy, ty) = interp3(kf, p)
                ctx.setFillColor(UIColor(red: 60 / 255, green: 20 / 255, blue: 45 / 255, alpha: 0.25).cgColor)
                ctx.fillEllipse(in: CGRect(x: rr.midX - rr.width * 0.38, y: rr.maxY - rr.width * 0.12, width: rr.width * 0.76, height: rr.width * 0.2))
            }
            let w = rr.width * 1.12 * sx, h = rr.height * 1.12 * sy
            img.draw(in: CGRect(x: rr.midX - w / 2, y: rr.midY - h / 2 + ty, width: w, height: h))
        }
    }
    private func interp(_ kf: [(Double, CGFloat, CGFloat)], _ p: Double) -> (CGFloat, CGFloat) {
        for i in 1..<kf.count where p <= kf[i].0 {
            let a = kf[i - 1], b = kf[i], u = CGFloat((p - a.0) / (b.0 - a.0))
            return (a.1 + (b.1 - a.1) * u, a.2 + (b.2 - a.2) * u)
        }
        return (kf.last!.1, kf.last!.2)
    }
    private func interp3(_ kf: [(Double, CGFloat, CGFloat, CGFloat)], _ p: Double) -> (CGFloat, CGFloat, CGFloat) {
        for i in 1..<kf.count where p <= kf[i].0 {
            let a = kf[i - 1], b = kf[i], u = CGFloat((p - a.0) / (b.0 - a.0))
            return (a.1 + (b.1 - a.1) * u, a.2 + (b.2 - a.2) * u, a.3 + (b.3 - a.3) * u)
        }
        return (kf.last!.1, kf.last!.2, kf.last!.3)
    }

    // MARK: flying beads (both ends looked up every frame, so zooming mid-flight still lands right)
    private func drawFlies(_ ctx: CGContext, _ g: Game) {
        let t = now()
        for f in g.flies {
            let p = (t - f.t0) / 320
            if p < 0 || p > 1 { continue }
            let e = CGFloat(p < 0.5 ? 2 * p * p : 1 - pow(-2 * p + 2, 2) / 2)
            let a = spotRect(f.from), b = spotRect(f.to)
            let x = a.minX + (b.minX - a.minX) * e, y = a.minY + (b.minY - a.minY) * e, sz = a.width + (b.width - a.width) * e
            guard let img = GameData.shared.bead(g.style, f.color) else { continue }
            let w = sz * 1.12
            img.draw(in: CGRect(x: x + sz / 2 - w / 2, y: y + sz / 2 - w / 2, width: w, height: w))
        }
    }
}

extension Notification.Name {
    static let cleezeZoom = Notification.Name("cleezeZoom")
    static let cleezeZoomToggle = Notification.Name("cleezeZoomToggle")
}

struct BoardRep: UIViewRepresentable {
    @ObservedObject var game: Game
    let trayRev: Int
    let styleKey: String
    func makeUIView(context: Context) -> BoardView {
        let v = BoardView()
        v.game = game
        game.onKick = { [weak v] in v?.kick() }
        game.onZoomHome = { [weak v] in v?.zoomHome() }
        return v
    }
    func updateUIView(_ v: BoardView, context: Context) { v.setNeedsDisplay() }
}
