import SwiftUI
import UIKit

/// Menu: 비즈 (bead picker) / 꾸미기 / 기타 tabs, like the web game's #menuOv.
struct MenuView: View {
    @EnvironmentObject var game: Game
    @State private var tab = "bead"
    @State private var open: String? = nil
    @State private var taps: [Date] = []
    var body: some View {
        let L = game.look
        Overlay(close: { game.menuOpen = false }) {
            Card {
                ScrollView(showsIndicators: false) {
                    VStack(spacing: 8) {
                        Text("Cleeze").font(Fonts.jua(28)).foregroundColor(Color(L.ink)).padding(.bottom, 4)
                            .onTapGesture { devTap() }
                        HStack(spacing: 6) {
                            ForEach([("bead", "비즈"), ("deco", "꾸미기"), ("etc", "기타")], id: \.0) { k, n in
                                Button(n) { game.ui(); tab = k }.buttonStyle(PillButton(kind: tab == k ? .pri : .normal)).frame(maxWidth: 160)
                            }
                        }
                        .padding(.bottom, 2)
                        if tab == "bead" { BeadPicker() }
                        if tab == "deco" { deco(L) }
                        if tab == "etc" { etc(L) }
                        if game.S?.photo == true {
                            Button("클래스 도안으로 돌아가기") { game.menuOpen = false; game.backToLevels() }.buttonStyle(PillButton(kind: .mint)).padding(.top, 8)
                        }
                    }
                }
                .frame(maxHeight: UIScreen.main.bounds.height * 0.8)
                .fixedSize(horizontal: false, vertical: true)
            }
        }
    }

    func devTap() {
        let t = Date()
        taps = taps.filter { t.timeIntervalSince($0) < 0.8 * Double(taps.count + 1) } + [t]
        if let f = taps.first, taps.count >= 7, t.timeIntervalSince(f) < 6 {
            taps = []
            game.dev.toggle(); game.save()
            game.toast(game.dev ? "개발자 모드: 전부 열림" : "개발자 모드 끔: 못 뽑은 건 ???")
        }
    }

    // MARK: 꾸미기
    @ViewBuilder func deco(_ L: Look) -> some View {
        let D = GameData.shared
        section("placed", "제자리 비즈 표시", D.name(D.placed, game.placedLook)) {
            Flow(D.placed.map { k, n in Chip(label: n, on: k == game.placedLook) { game.placedLook = k; game.save(); game.kick(); game.ui() } })
        }
        section("themes", "배경 테마", D.themes.first { $0.k == game.theme }?.n ?? "") {
            Flow(D.themes.filter { game.has($0.k) }.map { t in Chip(label: t.n, swatch: t.c, on: t.k == game.theme) { game.theme = t.k; game.save(); game.kick(); game.ui() } }
                 + Array(repeating: Chip(label: "???", swatch: "?", on: false, locked: true) { game.ui() }, count: D.themes.filter { !game.has($0.k) }.count))
        }
        section("shelves", "선반 꾸미기", D.shelves.first { $0.k == game.shelf }?.n ?? "") {
            let ok = { (k: String) in k == "base" || game.has("sh:" + k) }
            Flow(D.shelves.filter { ok($0.k) }.map { t in Chip(label: t.n, swatch: t.c, on: t.k == game.shelf) { game.shelf = t.k; game.save(); game.kick(); game.ui() } }
                 + Array(repeating: Chip(label: "???", swatch: "?", on: false, locked: true) { game.ui() }, count: D.shelves.filter { !ok($0.k) }.count))
        }
        section("effects", "완성 축하 이펙트", D.name(D.effects, game.effect)) {
            let ok = { (k: String) in k == "base" || game.has("fx:" + k) }
            Flow(D.effects.filter { ok($0.0) }.map { k, n in Chip(label: n, on: k == game.effect) { game.effect = k; game.save(); game.confettiID += 1 } }
                 + Array(repeating: Chip(label: "???", on: false, locked: true) { game.ui() }, count: D.effects.filter { !ok($0.0) }.count))
        }
    }

    @ViewBuilder func section<C: View>(_ id: String, _ title: String, _ cur: String, @ViewBuilder _ content: () -> C) -> some View {
        let L = game.look
        VStack(spacing: 0) {
            Button { game.ui(); withAnimation(.interpolatingSpring(stiffness: 260, damping: 16)) { open = open == id ? nil : id } } label: {
                HStack(spacing: 8) {
                    Text(title).font(Fonts.jua(18)).foregroundColor(Color(L.ink))
                    Spacer()
                    Text(cur).font(Fonts.dodum(13)).foregroundColor(Color(L.soft)).lineLimit(1)
                    Text("▾").foregroundColor(Color(L.acc)).rotationEffect(.degrees(open == id ? 180 : 0))
                }
                .frame(minHeight: 48)
            }
            .buttonStyle(.plain)
            if open == id { content().padding(.bottom, 12).transition(.scale(scale: 0.8).combined(with: .opacity)) }
        }
        .padding(.horizontal, 12)
        .background(RoundedRectangle(cornerRadius: 16).fill(Color(L.slot)))
    }

    // MARK: 기타
    @ViewBuilder func etc(_ L: Look) -> some View {
        VStack(spacing: 8) {
            Button { game.muted.toggle(); game.save(); game.ui() } label: {
                HStack {
                    Text("소리")
                    Spacer()
                    ZStack(alignment: game.muted ? .leading : .trailing) {
                        Capsule().fill(game.muted ? Color(L.line) : Color(hex: "#4fd1a1")).frame(width: 64, height: 30)
                        Text(game.muted ? "OFF" : "ON").font(Fonts.jua(13)).foregroundColor(game.muted ? Color(L.soft) : .white)
                            .frame(width: 64, height: 30, alignment: game.muted ? .trailing : .leading).padding(.horizontal, 9)
                        Circle().fill(.white).frame(width: 24, height: 24).shadow(color: .black.opacity(0.25), radius: 1.5, y: 1).padding(3)
                    }
                    .frame(width: 64, height: 30)
                }
                .padding(.horizontal, 16)
            }
            .buttonStyle(PillButton())
            volRow("효과음", $game.vs) { game.snd.put(game.effPut(), delay: 0) }
            volRow("버튼음", $game.vb) { game.ui() }
            Button("저장 코드 (다른 폰으로 옮기기)") { game.ui(); game.menuOpen = false; game.codeOpen = true }.buttonStyle(PillButton())
        }
    }
    func volRow(_ name: String, _ v: Binding<Double>, _ tryIt: @escaping () -> Void) -> some View {
        let L = game.look
        return HStack(spacing: 10) {
            Text(name).font(Fonts.jua(17)).foregroundColor(Color(L.ink)).frame(minWidth: 52, alignment: .leading)
            Slider(value: Binding(get: { v.wrappedValue }, set: { v.wrappedValue = (($0 * 20).rounded()) / 20 }), in: 0...1,
                   onEditingChanged: { e in if !e { game.save(); tryIt() } }).tint(Color(L.acc))
            Text("\(Int((v.wrappedValue * 100).rounded()))%").font(Fonts.dodum(15)).foregroundColor(Color(L.soft)).frame(minWidth: 42, alignment: .trailing)
        }
        .padding(.horizontal, 16).padding(.vertical, 6)
        .background(Capsule().fill(Color(L.panel)))
        .overlay(Capsule().stroke(Color(L.line), lineWidth: 2))
    }
}

struct Chip: Identifiable {
    let id = UUID()
    var label: String
    var swatch: String? = nil
    var on: Bool
    var locked = false
    var action: () -> Void
}

/// wrapping row of small pill buttons (.snds)
struct Flow: View {
    @EnvironmentObject var game: Game
    let chips: [Chip]
    init(_ c: [Chip]) { chips = c }
    var body: some View {
        let L = game.look
        FlowLayout(spacing: 6) {
            ForEach(Array(chips.enumerated()), id: \.offset) { _, c in
                Button(action: c.action) {
                    HStack(spacing: 4) {
                        if let s = c.swatch {
                            if s == "?" { Text("?").font(Fonts.jua(10)).foregroundColor(.white).frame(width: 14, height: 14).background(Circle().fill(Color(L.soft))) }
                            else { Circle().fill(Color(hex: s)).frame(width: 14, height: 14).overlay(Circle().stroke(Color.black.opacity(0.15), lineWidth: 1)) }
                        }
                        Text(c.label).tracking(c.locked ? 1 : 0)
                    }
                    .padding(.horizontal, -4)
                    .foregroundColor(c.on ? .white : c.locked ? Color(L.soft) : Color(L.ink))
                }
                .buttonStyle(PillButton(kind: c.on ? .pri : .normal, height: 36, font: 14))
                .opacity(c.locked ? 0.75 : 1)
            }
        }
    }
}

struct FlowLayout: Layout {
    var spacing: CGFloat = 6
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let W = proposal.width ?? 320
        var x: CGFloat = 0, y: CGFloat = 0, rowH: CGFloat = 0, maxW: CGFloat = 0
        for s in subviews {
            let z = s.sizeThatFits(.unspecified)
            if x > 0 && x + z.width > W { x = 0; y += rowH + spacing; rowH = 0 }
            x += z.width + spacing; rowH = max(rowH, z.height); maxW = max(maxW, x)
        }
        return CGSize(width: min(W, maxW), height: y + rowH)
    }
    func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        // rows are centred, like the web game's flex-wrap + justify-content:center
        var rows: [[(Int, CGSize)]] = [[]]
        var x: CGFloat = 0
        for (i, s) in subviews.enumerated() {
            let z = s.sizeThatFits(.unspecified)
            if x > 0 && x + z.width > b.width { rows.append([]); x = 0 }
            rows[rows.count - 1].append((i, z)); x += z.width + spacing
        }
        var y = b.minY
        for r in rows {
            let w = r.reduce(0) { $0 + $1.1.width } + spacing * CGFloat(max(0, r.count - 1))
            var xx = b.minX + (b.width - w) / 2
            let h = r.map { $0.1.height }.max() ?? 0
            for (i, z) in r { subviews[i].place(at: CGPoint(x: xx, y: y + (h - z.height) / 2), proposal: ProposedViewSize(z)); xx += z.width + spacing }
            y += h + spacing
        }
    }
}

// MARK: bead picker: browse with arrows, hear it, then 확인 to use it
struct BeadPicker: View {
    @EnvironmentObject var game: Game
    @State private var st = "gloss"
    @State private var put = "ppyok"
    @State private var done = "chime"
    @State private var lift = "soft"
    @State private var playT0: Date? = nil
    let D = GameData.shared

    var famB: SoundBundle? { D.bundle[D.famOf(st)] }
    func lists() -> [String: [String]] {
        let B = famB
        let liftL: [String] = B?.lift != nil ? [B!.lift![put] ?? "soft"] : D.lifts.map { $0.0 }.filter { $0 != "kpull" }
        return ["style": D.styles.map { $0.k }, "lift": liftL, "put": B?.puts ?? [], "done": B?.done ?? []]
    }
    func pkHas(_ s: String) -> Bool {
        let f = D.famOf(st)
        if s == "style" { return game.has(st) }
        if f != "n" {
            if !game.has(st) { return false }
            if s == "done" { return true }
            return put == famB?.puts.first || game.has(put)
        }
        return game.has(s == "lift" ? lift : s == "put" ? put : done)
    }
    func fix() {
        let L = lists()
        if !(L["put"] ?? []).contains(put) { put = L["put"]?.first ?? "ppyok" }
        if !(L["done"] ?? []).contains(done) { done = L["done"]?.first ?? "chime" }
        let L2 = lists()["lift"] ?? []
        if !L2.contains(lift) { lift = famB?.lift != nil ? (L2.first ?? "soft") : (L2.contains(game.sndLift) ? game.sndLift : (L2.first ?? "soft")) }
    }
    func value(_ s: String) -> String { s == "style" ? st : s == "lift" ? lift : s == "put" ? put : done }
    func set(_ s: String, _ v: String) { switch s { case "style": st = v; case "lift": lift = v; case "put": put = v; default: done = v } }
    func canStep(_ s: String, _ d: Int) -> Bool { let A = lists()[s] ?? []; let i = A.firstIndex(of: value(s)) ?? 0, j = i + d; return A.count >= 2 && j >= 0 && j < A.count }
    func step(_ s: String, _ d: Int) {
        let A = lists()[s] ?? []; let i = A.firstIndex(of: value(s)) ?? 0, j = i + d
        guard j >= 0 && j < A.count else { return }
        set(s, A[j]); fix(); playT0 = nil
        if !pkHas(s) || (s == "style" && !pkHas("put")) { game.ui(); return }
        let snd = game.snd
        switch s {
        case "style": for i in 0..<2 { snd.previewPut(put, delay: Double(i) * 0.09) }
        case "lift": snd.previewLift(lift, n: 4)
        case "put": for i in 0..<3 { snd.previewPut(put, delay: Double(i) * 0.1) }
        default: snd.previewDone(done)
        }
    }

    var body: some View {
        let L = game.look
        VStack(spacing: 0) {
            head("비즈 디자인", first: true)
            HStack(spacing: 8) {
                arrow("style", -1)
                VStack(spacing: 0) {
                    PickerCanvas(st: st, put: put, kc: D.isKC(st), locked: !game.has(st), playT0: playT0)
                        .aspectRatio(600.0 / 170.0, contentMode: .fit).clipShape(RoundedRectangle(cornerRadius: 10))
                    HStack(alignment: .firstTextBaseline, spacing: 6) {
                        Text(game.has(st) ? D.styleName(st) : "???").font(Fonts.jua(17)).foregroundColor(Color(L.ink))
                        if game.has(st) { grade }
                    }
                    .padding(.top, 8)
                }
                .padding(8)
                .background(RoundedRectangle(cornerRadius: 16).fill(Color(L.panel)))
                arrow("style", 1)
            }
            head("집는 소리"); valRow("lift", pkHas("lift") ? (D.liftName[lift] ?? D.name(D.lifts, lift)) : "???") { game.snd.previewLift(lift, n: 4) }
            head("넣는 소리"); valRow("put", pkHas("put") ? D.name(D.puts, put) : "???") { for i in 0..<3 { game.snd.previewPut(put, delay: Double(i) * 0.12) } }
            head("완성 소리"); valRow("done", pkHas("done") ? D.name(D.dones, done) : "???") { game.snd.previewDone(done) }
            let all = pkHas("style") && pkHas("lift") && pkHas("put") && pkHas("done")
            HStack(spacing: 8) {
                Button("들어보기") { listen() }.buttonStyle(PillButton(height: 50, font: 18)).disabled(!all).opacity(all ? 1 : 0.45)
                Button("확인") { ok() }.buttonStyle(PillButton(kind: .pri, height: 50, font: 18)).disabled(!all).opacity(all ? 1 : 0.45)
            }
            .padding(.top, 16)
        }
        .padding(.vertical, 14).padding(.horizontal, 12)
        .background(RoundedRectangle(cornerRadius: 20).fill(Color(L.slot)))
        .onAppear {
            st = game.style; put = game.effPut(); done = game.effDone(); lift = game.effLift(); fix()
        }
    }
    var grade: some View {
        let g: (String, String) = D.free.contains(st) ? ("일반", "no") : (D.famOf(st) == "n" ? ("일반", "no") : ("특수", "sp"))
        let (bg, fg): (Color, Color) = g.1 == "sp" ? (Color(hex: "#8c5ce6"), .white) : (Color(hex: "#e3e0e6"), Color(hex: "#6d6874"))
        return Text(g.0).font(Fonts.jua(11)).padding(.horizontal, 7).padding(.vertical, 1).foregroundColor(fg).background(Capsule().fill(bg))
    }
    func head(_ t: String, first: Bool = false) -> some View {
        HStack { Text(t).font(Fonts.jua(14)).foregroundColor(Color(game.look.soft)); Spacer() }.padding(.horizontal, 4).padding(.top, first ? 0 : 12).padding(.bottom, 6)
    }
    func arrow(_ s: String, _ d: Int) -> some View {
        Button(d < 0 ? "◀" : "▶") { Sound.shared.start(); step(s, d) }
            .font(.system(size: 22)).foregroundColor(Color(game.look.acc)).frame(width: 36, height: 44)
            .disabled(!canStep(s, d)).opacity(canStep(s, d) ? 1 : 0.2)
    }
    func valRow(_ s: String, _ label: String, _ playIt: @escaping () -> Void) -> some View {
        let L = game.look, ok = pkHas(s)
        return HStack(spacing: 8) {
            arrow(s, -1)
            Button { Sound.shared.start(); if ok { playIt() } else { game.ui() } } label: {
                HStack(spacing: 6) { Text(label).tracking(ok ? 0 : 1); Text("♪").font(.system(size: 13)).foregroundColor(Color(L.acc)).opacity(0.7) }
                    .font(Fonts.jua(17)).foregroundColor(ok ? Color(L.ink) : Color(L.soft))
                    .frame(maxWidth: .infinity, minHeight: 46)
                    .background(RoundedRectangle(cornerRadius: 14).fill(Color(L.panel)))
            }
            .buttonStyle(.plain)
            arrow(s, 1)
        }
    }
    func listen() {
        Sound.shared.start()
        playT0 = Date()
        let snd = game.snd, kc = D.isKC(st)
        snd.previewLift(lift, n: 4)
        for i in 0..<6 { snd.previewPut(put, delay: 0.25 + Double(i) * 0.13 + (kc ? 0.06 : 0.03)) }
        snd.previewDone(done, delay: 0.25 + 6 * 0.13 + 0.2)
    }
    func ok() {
        game.style = st; game.sndPut = put; game.sndDone = done
        if D.bundle[D.famOf(st)]?.lift == nil { game.sndLift = lift }
        game.save(); game.kick(); game.ui(); game.menuOpen = false
        game.toast("\(D.styleName(st))(으)로 바꿨어!")
    }
}

/// the picker's preview strip: 6 colours on top, 6 matching empty spots below; 들어보기 lifts one and drops 6 beads in
struct PickerCanvas: View {
    let st: String, put: String, kc: Bool, locked: Bool
    let playT0: Date?
    var body: some View {
        TimelineView(.animation(paused: playT0 == nil || Date().timeIntervalSince(playT0!) > 2.8)) { tl in
            Canvas { ctx, size in
                ctx.scaleBy(x: size.width / 600, y: size.height / 170)
                ctx.withCGContext { cg in
                    UIGraphicsPushContext(cg)
                    draw(cg, playT0.map { tl.date.timeIntervalSince($0) * 1000 })
                    UIGraphicsPopContext()
                }
            }
        }
    }
    func draw(_ g: CGContext, _ el: Double?) {
        let D = GameData.shared, R: CGFloat = 34
        if locked {
            for i in 0..<6 {
                let x = 50 + CGFloat(i) * 100
                UIColor(hex: "#e9e4ee").setFill(); UIRectFill(CGRect(x: x - 50, y: 0, width: 100, height: 170))
                UIColor(hex: "#bdb6c8").setFill(); UIBezierPath(ovalIn: CGRect(x: x - 30, y: 18, width: 60, height: 60)).fill()
                UIColor(hex: "#d6d0de").setFill(); UIBezierPath(ovalIn: CGRect(x: x - 27, y: 106, width: 54, height: 54)).fill()
                let a: [NSAttributedString.Key: Any] = [.font: UIFont.boldSystemFont(ofSize: 30), .foregroundColor: UIColor.white]
                let s = NSAttributedString(string: "?", attributes: a), z = s.size()
                s.draw(at: CGPoint(x: x - z.width / 2, y: 49 - z.height / 2))
            }
            return
        }
        let cols = (0..<6).map { Int((Double($0) + 0.5) * Double(D.pal.count) / 6) }
        func bead(_ ci: Int, _ x: CGFloat, _ y: CGFloat, _ r: CGFloat, _ sx: CGFloat = 1, _ sy: CGFloat = 1) {
            guard let img = D.bead(st, ci) else { return }
            let s = r * 2.2 + 2
            img.draw(in: CGRect(x: x - s * sx / 2, y: y - s * sy / 2, width: s * sx, height: s * sy))
        }
        for (i, ci) in cols.enumerated() {
            let x = 50 + CGFloat(i) * 100
            D.bgc[ci].setFill(); UIRectFill(CGRect(x: x - 50, y: 0, width: 100, height: 96))
            if i == 1, let el = el {
                let end = 250.0 + 6 * 130 + 300
                let up = el < end ? min(1, el / 180) : max(0, 1 - (el - end) / 200)
                let o = CGFloat(1 - (1 - up) * (1 - up)), w = el < 220 ? CGFloat(sin(el / 220 * .pi) * 0.08) : 0
                UIColor(red: 60 / 255, green: 20 / 255, blue: 45 / 255, alpha: 0.18).setFill()
                UIBezierPath(ovalIn: CGRect(x: x - R * 0.8 * (1 - 0.25 * o), y: 48 + R * 0.9 - R * 0.22, width: R * 1.6 * (1 - 0.25 * o), height: R * 0.44)).fill()
                bead(ci, x, 48 - 9 * o, R, 1 + 0.1 * o + w, 1 + 0.1 * o - w * 0.6)
                continue
            }
            bead(ci, x, 48, R)
        }
        let ci = cols[1]
        for i in 0..<6 {
            let x = 50 + CGFloat(i) * 100, y: CGFloat = 133
            D.bgc[ci].setFill(); UIRectFill(CGRect(x: x - 50, y: 96, width: 100, height: 74))
            let t = el.map { ($0 - 250 - Double(i) * 130) / (kc ? 320 : 260) } ?? -1
            if t < 0 {
                if kc { BoardView.drawSwitch(g, x, y, R * 0.82, ci) }
                else if let m = D.mask(st, D.sock[ci]) { let s = GameData.spriteSize / GameData.spriteR * R * 0.84; m.draw(in: CGRect(x: x - s / 2, y: y - s / 2, width: s, height: s)) }
                continue
            }
            if kc {
                var dy: CGFloat = 0, sx: CGFloat = 1, sy: CGFloat = 1, p: CGFloat = 0
                if t < 0.4 { dy = -30 * CGFloat(1 - (t / 0.4) * (t / 0.4)) }
                else if t < 0.72 { let e = CGFloat((t - 0.4) / 0.32); sy = 1 - 0.13 * sin(e * .pi); sx = 1 + 0.05 * sin(e * .pi); p = sin(e * .pi) }
                if t < 0.75 { BoardView.drawSwitch(g, x, y, R * 0.82, ci, p) }
                bead(ci, x, y + dy, (R * 0.82).rounded(), sx, sy)
            } else {
                let p = CGFloat(min(1, t)), b = p < 0.6 ? 1.25 * p / 0.6 : 1.25 - 0.25 * (p - 0.6) / 0.4
                bead(ci, x, y, (R * 0.82).rounded(), b, b)
            }
        }
        if let el = el {
            let gt = (el - 250 - 6 * 130 - 200) / 700
            if gt > 0 && gt < 1 { UIColor(white: 1, alpha: CGFloat(0.6 * sin(.pi * gt))).setFill(); UIRectFill(CGRect(x: 0, y: 96, width: 600, height: 74)) }
        }
    }
}
