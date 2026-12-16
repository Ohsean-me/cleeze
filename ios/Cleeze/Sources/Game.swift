import SwiftUI
import UIKit

@inline(__always) func now() -> Double { CACurrentMediaTime() * 1000 }

struct Sel { var src: String; var color: Int; var idx: [Int]; var t0: Double }   // src: "board" | "tray"
struct Anim { var type: String; var t0: Double; var d: Double; var c: Int = -1 }   // pop, wob, shake, ghost
struct TrayVis { var kind: String; var c: Int; var until: Double }                // ghost = still shown lifted, pend = not arrived yet
enum Spot { case cell(Int), slot(Int) }
struct Fly { var color: Int; var from: Spot; var to: Spot; var t0: Double }
struct Shine { var c: Int; var t0: Double }
struct ColItem: Codable { var w: Int; var h: Int; var c: [Int]; var t: Double }

/// Saved progress. Kept in Application Support (and mirrored to UserDefaults), so it survives app updates.
struct SaveData: Codable {
    var pv: Int = 4
    var S: Board?
    var lv: Int = 1
    var done: Int = 0
    var muted: Bool = false
    var style: String = "gloss"
    var stash: Board?
    var sndLift: String = "soft", sndPut: String = "ppyok", sndDone: String = "chime"
    var gems: Int = 0
    var owned: [String] = []
    var theme: String = "base", shelf: String = "base", effect: String = "base", placedLook: String = "noshadow"
    var cleared: [Int] = []
    var cst: [String: String] = [:]
    var vs: Double = 1, vb: Double = 1
    var dev: Bool = false
}

final class Game: ObservableObject {
    static let PV = 4
    let D = GameData.shared
    let snd = Sound.shared

    // progress & settings
    @Published var S: Board?
    @Published var lv = 1
    var done = 0
    @Published var gems = 0
    @Published var owned: [String] = []
    @Published var cleared: [Int] = []
    var clearedSt: [String: String] = [:]
    var stash: Board?
    @Published var style = "gloss"
    @Published var sndLift = "soft"
    @Published var sndPut = "ppyok"
    @Published var sndDone = "chime"
    @Published var theme = "base"
    @Published var shelf = "base"
    @Published var effect = "base"
    @Published var placedLook = "noshadow"
    @Published var muted = false { didSet { snd.muted = muted } }
    @Published var vs: Double = 1 { didSet { snd.vs = Float(vs) } }
    @Published var vb: Double = 1 { didSet { snd.vb = Float(vb) } }
    @Published var dev = false

    // screens
    @Published var showStart = true
    @Published var menuOpen = false
    @Published var gachaOpen = false
    @Published var classesOpen = false
    @Published var photosOpen = false
    @Published var photoMakerOpen = false
    @Published var aegyoOpen = false
    @Published var codeOpen = false
    @Published var legend: (name: String, got: Int)? = nil
    @Published var toastText: String? = nil
    @Published var toastID = 0
    @Published var confettiID = 0
    @Published var selInfo: (color: Int, n: Int)? = nil
    @Published var leftNow = 0
    @Published var winText = ""
    @Published var winMsg = ""
    @Published var winGem = ""
    @Published var winNext = "다음 클래스"
    @Published var trayRev = 0     // bumps when the shelf changes (footer text)

    // live board state (read every frame by BoardView, not published)
    var sel: Sel? { didSet { selInfo = sel.map { ($0.color, $0.idx.count) } } }
    var autoNext = false
    var anims: [Int: Anim] = [:]
    var trayVis: [Int: TrayVis] = [:]
    var trayArrive: [Int: Double] = [:]
    var shines: [Shine] = []
    var flies: [Fly] = []
    var view = (z: CGFloat(1), x: CGFloat(0), y: CGFloat(0))
    var hintUntil: Double = 0
    var lastOk: Double = 0, combo = 0
    var busy = false
    var onKick: (() -> Void)?        // BoardView redraw / animation loop
    var onZoomHome: (() -> Void)?

    init() {
        snd.muted = false
        if load() {
            compact()
            if let s = S, !s.finished && leftCount() == 0 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { self.win() } }
        } else {
            startLevel(builtin(), LevelGen.fracFor(lv))
        }
        snd.vs = Float(vs); snd.vb = Float(vb); snd.muted = muted
        refreshStat()
        // CI screenshots only (simulator launch argument: -ciScreen game|menu|gacha)
        switch UserDefaults.standard.string(forKey: "ciScreen") ?? "" {
        case "game": showStart = false
        case "menu": showStart = false; menuOpen = true
        case "gacha": gems = max(gems, 40); gachaOpen = true
        default: break
        }
    }

    // MARK: persistence
    static var saveURL: URL {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("cleeze-save.json")
    }
    static var colURL: URL { saveURL.deletingLastPathComponent().appendingPathComponent("cleeze-collection.json") }

    func save() {
        let d = SaveData(pv: Game.PV, S: S, lv: lv, done: done, muted: muted, style: style, stash: stash, sndLift: sndLift, sndPut: sndPut, sndDone: sndDone,
                         gems: gems, owned: owned, theme: theme, shelf: shelf, effect: effect, placedLook: placedLook, cleared: cleared, cst: clearedSt,
                         vs: vs, vb: vb, dev: dev)
        guard let data = try? JSONEncoder().encode(d) else { return }
        try? data.write(to: Game.saveURL, options: .atomic)
        UserDefaults.standard.set(data, forKey: "cleeze.save")
    }

    private func load() -> Bool {
        var raw = try? Data(contentsOf: Game.saveURL)
        if raw == nil { raw = UserDefaults.standard.data(forKey: "cleeze.save") }
        guard let r = raw, let o = try? JSONDecoder().decode(SaveData.self, from: r) else { return false }
        vs = min(1, max(0, o.vs)); vb = min(1, max(0, o.vb))
        gems = o.gems; owned = o.owned; done = o.done; muted = o.muted; dev = o.dev
        if D.styles.contains(where: { $0.k == o.style }) { style = o.style }
        theme = o.theme; shelf = o.shelf; effect = o.effect
        if D.placed.contains(where: { $0.0 == o.placedLook }) { placedLook = o.placedLook }
        if D.puts.contains(where: { $0.0 == o.sndPut }) { sndPut = o.sndPut }
        if D.lifts.contains(where: { $0.0 == o.sndLift }) { sndLift = o.sndLift }
        if D.dones.contains(where: { $0.0 == o.sndDone }) { sndDone = o.sndDone }
        guard let s = o.S, o.pv == Game.PV else { return false }
        S = s; lv = max(1, o.lv); stash = o.stash; cleared = o.cleared; clearedSt = o.cst
        return true
    }

    // MARK: helpers
    var look: Look { Look.make(theme: theme, dark: UITraitCollection.current.userInterfaceStyle == .dark) }
    func has(_ k: String) -> Bool { dev || D.free.contains(k) || owned.contains(k) }
    var fam: String { D.famOf(style) }
    var isKC: Bool { D.isKC(style) }
    func wrong(_ i: Int) -> Bool { guard let s = S else { return false }; return s.cur[i] >= 0 && s.cur[i] != s.tgt[i] }
    func leftCount() -> Int { guard let s = S else { return 0 }; var n = 0; for i in 0..<s.cur.count where s.cur[i] != s.tgt[i] { n += 1 }; return n }
    func colorDone(_ c: Int) -> Bool { guard let s = S else { return false }; for i in 0..<s.tgt.count where s.tgt[i] == c && s.cur[i] != c { return false }; return true }
    func kick() { onKick?() }
    func toast(_ m: String) { toastText = m; toastID += 1 }
    func ui() { snd.ui(keyboard: theme == "keyboard") }
    func refreshStat() { leftNow = leftCount(); trayRev += 1 }

    // sound choice actually in effect (a special bead's own sounds come with the bead)
    func famOk(_ k: String) -> Bool { let f = fam; guard let B = D.bundle[f] else { return has(k) }; return f == "n" ? has(k) : (k == B.puts.first || B.done.contains(k) || has(k)) }
    func effPut() -> String { let G = (D.bundle[fam]?.puts ?? []).filter(famOk); return G.contains(sndPut) ? sndPut : (G.first ?? "ppyok") }
    func effDone() -> String { let G = (D.bundle[fam]?.done ?? []).filter(famOk); return G.contains(sndDone) ? sndDone : (G.first ?? "chime") }
    func effLift() -> String { if let L = D.bundle[fam]?.lift { return L[effPut()] ?? "soft" }; return has(sndLift) ? sndLift : "soft" }

    // MARK: levels
    func builtin() -> Pic {
        let P = D.patterns
        guard !P.isEmpty else { return Pic(name: "딸기", w: 3, h: 3, cells: [4, 4, 4, 4, 5, 4, 4, 4, 4]) }
        var p = P[(lv - 1) % P.count]
        p = Pic(name: "클래스 \(lv) · \(p.name)", w: p.w, h: p.h, cells: p.cells, cyc: p.cyc, hd: p.hd)
        return p
    }

    func startLevel(_ P: Pic, _ frac: Int) {
        sel = nil; autoNext = false; view = (1, 0, 0)
        var b = LevelGen.make(P, frac)
        S = b
        b.total = leftCount()
        b.awarded = Array(Set(b.tgt)).filter { $0 >= 0 && colorDone($0) }
        S = b
        anims.removeAll(); trayVis.removeAll(); trayArrive.removeAll(); flies.removeAll(); shines.removeAll(); busy = false
        save(); refreshStat(); kick()
    }

    func nextLevel() {
        guard let s = S else { return }
        if s.photo { backToLevels(); return }
        lv += 1; snd.magic(); startLevel(builtin(), LevelGen.fracFor(lv))
    }

    func backToLevels() {
        sel = nil; anims.removeAll(); view = (1, 0, 0)
        if let st = stash { S = st; stash = nil; compact(); save(); refreshStat() } else { startLevel(builtin(), LevelGen.fracFor(lv)) }
        snd.magic(); toast("\(S?.name ?? "") 이어서 하자!"); kick()
    }

    func playSecret(_ i: Int) {
        guard i >= 0 && i < D.secrets.count else { return }
        let P = D.secrets[i]
        snd.magic()
        if let s = S, !s.photo, !s.finished { stash = s }
        startLevel(Pic(name: "비밀 · " + P.name, w: P.w, h: P.h, cells: P.cells), 5)
        S?.photo = true; S?.secret = true; save()
        showStart = false
    }

    func playPhoto(_ P: Pic, clump: Int) {
        snd.magic()
        if let s = S, !s.photo, !s.finished { stash = s }
        startLevel(P, clump)
        S?.photo = true; save()
        showStart = false
    }

    // MARK: core loop
    // 1) tap a bead on the board: it and every connected bead of the same colour (diagonals too) float up.
    // 2) then tap the shelf to park them, or tap an empty spot whose background colour matches to drop them in.
    static let NB = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)]
    func region(_ i: Int, _ ok: (Int) -> Bool) -> [Int] {
        guard let s = S else { return [] }
        var out: [Int] = [], seen: Set<Int> = [i], q = [i], h = 0
        while h < q.count {
            let p = q[h]; h += 1; out.append(p)
            let x = p % s.w, y = p / s.w
            for (a, b) in Game.NB {
                let X = x + a, Y = y + b
                if X < 0 || Y < 0 || X >= s.w || Y >= s.h { continue }
                let j = Y * s.w + X
                if !seen.contains(j) && ok(j) { seen.insert(j); q.append(j) }
            }
        }
        return out
    }
    func deselect() { sel = nil; kick() }
    static func stepMs(_ n: Int) -> Double { max(60, min(90, 1800 / Double(max(n, 1)))) }

    func tap(_ i: Int) {
        guard var s = S, !s.finished else { return }
        if s.tgt[i] < 0 { return }
        let have = s.cur[i], t = now()
        if have >= 0 {
            if !wrong(i) { anims[i] = Anim(type: "wob", t0: t, d: 240); kick(); return }
            if let se = sel, se.src == "board", se.idx.contains(i) { deselect(); return }
            let idx = region(i) { j in s.cur[j] == have && self.wrong(j) }
            sel = Sel(src: "board", color: have, idx: idx, t0: t)
            snd.lift(effLift(), n: idx.count); kick(); return
        }
        guard var se = sel else {
            anims[i] = Anim(type: "shake", t0: t, d: 320); kick(); toast("여긴 \(D.pal[s.tgt[i]].name) 비즈 자리야"); return
        }
        if s.tgt[i] != se.color { anims[i] = Anim(type: "shake", t0: t, d: 320); kick(); toast("여긴 \(D.pal[s.tgt[i]].name) 자리야"); return }
        let holes = region(i) { j in s.cur[j] < 0 && s.tgt[j] == se.color }
        let n = min(holes.count, se.idx.count)
        combo = t - lastOk < 1600 ? min(combo + 2, 8) : 0; lastOk = t
        let src = Array(se.idx.prefix(n)); se.idx.removeFirst(n)
        let gap = Game.stepMs(n), put = effPut(), pud = fam == "pud"
        for (k, p) in holes.prefix(n).enumerated() {
            let sk = src[k], dl = Double(k) * gap
            flies.append(Fly(color: se.color, from: se.src == "board" ? .cell(sk) : .slot(sk), to: .cell(p), t0: t + dl))
            if se.src == "board" {
                s.cur[sk] = -1
                if dl > 0 { anims[sk] = Anim(type: "ghost", t0: t, d: dl, c: se.color) }
            } else {
                s.tray[sk] = -1
                if dl > 0 { trayVis[sk] = TrayVis(kind: "ghost", c: se.color, until: t + dl) }
            }
            s.cur[p] = se.color
            anims[p] = Anim(type: "pop", t0: t + dl + 300, d: pud ? 950 : 300)
            snd.put(put, delay: (dl + 320) / 1000)
        }
        S = s
        if se.idx.isEmpty { autoNext = se.src == "tray"; sel = nil } else { sel = se }
        finish(Double(n) * gap + 340)
    }

    func toTray() {
        guard var se = sel, se.src == "board", var s = S else { return }
        var free: [Int] = []
        for (k, c) in s.tray.enumerated() where c < 0 { free.append(k) }
        if free.isEmpty { trayShake = now(); kick(); toast("선반이 꽉 찼어! 애교로 칸을 늘려봐"); return }
        let n = min(free.count, se.idx.count), src = Array(se.idx.prefix(n)), t = now(), gap = Game.stepMs(n)
        se.idx.removeFirst(n)
        for (k, p) in src.enumerated() {
            let dl = Double(k) * gap, fk = free[k]
            flies.append(Fly(color: se.color, from: .cell(p), to: .slot(fk), t0: t + dl))
            s.tray[fk] = se.color; s.cur[p] = -1
            if dl > 0 { anims[p] = Anim(type: "ghost", t0: t, d: dl, c: se.color) }
            trayVis[fk] = TrayVis(kind: "pend", c: se.color, until: t + dl + 320)
            trayArrive[fk] = t + dl + 320
        }
        let put = effPut()
        for k in 0..<n { snd.put(put, delay: (Double(k) * gap + 320) / 1000, low: true) }
        S = s
        if !se.idx.isEmpty { sel = se; toast("선반 자리가 모자라서 \(n)개만 올렸어") } else { sel = nil }
        busy = true; save(); refreshStat(); kick()
        DispatchQueue.main.asyncAfter(deadline: .now() + (Double(n) * gap + 360) / 1000) {
            self.busy = false; self.refreshStat(); self.kick()
            if self.stuck() { self.toast("막혔어! 애교로 선반을 늘려봐") }
        }
    }
    var trayShake: Double = 0

    /// shelf beads always sit packed from the top-left, no gaps
    func compact() {
        guard var s = S else { return }
        trayVis.removeAll()
        let b = s.tray.filter { $0 >= 0 }
        s.tray = s.tray.indices.map { $0 < b.count ? b[$0] : -1 }
        S = s
        if var se = sel, se.src == "tray" {
            let n = se.idx.count
            se.idx = Array(s.tray.indices.filter { s.tray[$0] == se.color }.prefix(n))
            sel = se.idx.isEmpty ? nil : se
        }
    }

    func trayBusy() -> Bool { let t = now(); return trayVis.values.contains { t < $0.until } }
    func boardBusy() -> Bool { let t = now(), lim: Double = isKC ? 240 : 120; return anims.values.contains { $0.type == "pop" && t < $0.t0 + lim } }

    func finish(_ ms: Double) {
        busy = true; save(); refreshStat(); kick()
        func settle() {
            if trayBusy() || boardBusy() { DispatchQueue.main.asyncAfter(deadline: .now() + 0.08) { settle() }; return }
            busy = false; compact(); save()
            let gained = checkColors()
            if autoNext {
                autoNext = false
                if sel == nil, let s = S, let c = s.tray.first(where: { $0 >= 0 }), leftCount() > 0 {
                    let idx = s.tray.indices.filter { s.tray[$0] == c }
                    sel = Sel(src: "tray", color: c, idx: idx, t0: now()); snd.lift(effLift(), n: idx.count)
                }
            }
            let t = now()
            for k in gained { trayArrive[k] = t }
            refreshStat(); kick()
            if leftCount() == 0 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { self.win() } }
            else if stuck() { toast("막혔어! 애교로 선반을 늘려봐") }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + ms / 1000) { settle() }
    }

    func trayTap(_ k: Int?) {
        guard let s = S, !s.finished else { return }
        guard let k = k, k < s.tray.count, s.tray[k] >= 0 else {
            if let se = sel, se.src == "board" { toTray() }
            return
        }
        if let se = sel, se.src == "board", trayVisible(k) < 0 { toTray(); return }
        let c = s.tray[k]
        if let se = sel, se.src == "tray", se.color == c { deselect(); return }
        let idx = s.tray.indices.filter { s.tray[$0] == c }
        sel = Sel(src: "tray", color: c, idx: idx, t0: now()); snd.lift(effLift(), n: idx.count); kick()
    }

    /// what a shelf slot shows right now: colour (or -1) and whether it is lifted
    func trayVisible(_ k: Int) -> Int {
        guard let s = S, k < s.tray.count else { return -1 }
        if let v = trayVis[k] { if now() >= v.until { trayVis[k] = nil } else { return v.kind == "ghost" ? v.c : -1 } }
        return s.tray[k]
    }

    func addSlots(_ n: Int) -> [Int] {
        guard var s = S else { return [] }
        let st = s.tray.count, add = max(0, min(n, MAXSLOTS - st))
        for _ in 0..<add { s.tray.append(-1) }
        S = s
        return Array(st..<(st + add))
    }

    func checkColors() -> [Int] {
        guard let s0 = S else { return [] }
        var got: [Int] = []
        for c in Set(s0.tgt) where c >= 0 && !(S?.awarded.contains(c) ?? true) && colorDone(c) {
            S?.awarded.append(c)
            got += addSlots(6)
            shines.append(Shine(c: c, t0: now()))
            snd.done(effDone())
            kick()
        }
        if !got.isEmpty { save() }
        return got
    }

    func stuck() -> Bool {
        guard let s = S else { return false }
        if s.tray.contains(-1) { return false }
        var need = Set<Int>()
        for (i, c) in s.cur.enumerated() where c < 0 && s.tgt[i] >= 0 { need.insert(s.tgt[i]) }
        if s.tray.contains(where: { need.contains($0) }) { return false }
        for i in 0..<s.cur.count where wrong(i) && need.contains(s.cur[i]) { return false }
        return true
    }

    /// finger-friendly taps: a tap that lands on a bead already in place (or a spot it can't use) goes to the nearest
    /// bead or hole that can actually be used, within about a fingertip (28 pt).
    func playAt(fx: CGFloat, fy: CGFloat, c: CGFloat) {
        guard let s = S, !s.finished else { return }
        let x = Int(floor(fx)), y = Int(floor(fy))
        if x < -1 || y < -1 || x > s.w || y > s.h { return }
        func inb(_ X: Int, _ Y: Int) -> Bool { X >= 0 && Y >= 0 && X < s.w && Y < s.h }
        func hole(_ j: Int) -> Bool { if let se = sel { return s.cur[j] < 0 && s.tgt[j] == se.color }; return false }
        func stray(_ j: Int) -> Bool { s.cur[j] >= 0 && wrong(j) && !(sel != nil && s.cur[j] == sel!.color) }
        func useful(_ j: Int) -> Bool { s.tgt[j] >= 0 && (hole(j) || stray(j) || (sel != nil && sel!.src == "board" && sel!.idx.contains(j))) }
        if inb(x, y) && useful(y * s.w + x) { tap(y * s.w + x); return }
        let R = max(1.1, 28 / c)
        var best = -1, bd = CGFloat.greatestFiniteMagnitude
        for Y in Int(floor(fy - R))...Int(floor(fy + R)) {
            for X in Int(floor(fx - R))...Int(floor(fx + R)) {
                if !inb(X, Y) { continue }
                let j = Y * s.w + X
                if !useful(j) { continue }
                let d = hypot(CGFloat(X) + 0.5 - fx, CGFloat(Y) + 0.5 - fy) - (hole(j) ? 0.15 : 0)
                if d <= R && d < bd { bd = d; best = j }
            }
        }
        if best >= 0 { tap(best); return }
        if !inb(x, y) { return }
        tap(y * s.w + x)
    }

    // MARK: winning
    func win() {
        guard var s = S, !s.finished else { return }
        s.finished = true; S = s
        onZoomHome?()
        confettiID += 1
        done += 1
        if s.photo && !s.secret { addToCollection(s) }
        let pn = s.name.components(separatedBy: " · ").last ?? s.name
        let legSec = s.secret ? (D.secrets.firstIndex { $0.name == pn } ?? -1) : -1
        let pay = s.secret ? (legSec >= 0 && clearedSt["s\(legSec)"] == nil ? 100 : 0) : 10
        gems += pay
        if !s.photo && !cleared.contains(lv) { cleared.append(lv) }
        let gs = D.groupSecret
        if !s.photo && gs >= 0 && !owned.contains("sec:\(gs)") {
            let L = D.brLevels()
            if L.count == D.brSet.count && L.allSatisfy({ cleared.contains($0) }) {
                owned.append("sec:\(gs)")
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.6) {
                    self.snd.magic(); self.toast("🔮 브레인롯 여덟 친구 다 모았다! 전설 도안 「브레인롯 단체사진」이 열렸어. 클래스 컬렉션에서 해봐")
                }
            }
        }
        if !s.photo { clearedSt["\(lv)"] = style }
        if legSec >= 0 { clearedSt["s\(legSec)"] = style }
        let t = now()
        for c in Set(s.tgt) where c >= 0 { shines.append(Shine(c: c, t0: t)) }
        kick()
        winText = "\(pn) 완료!"
        winMsg = s.photo && !s.secret ? "세상에 하나뿐인 내 사진 도안 완성! 진짜 작품이야" : (D.msg[pn] ?? "한 알 한 알 다 채웠어! 오늘도 멋지게 해냈어")
        winGem = "💎\(gems) (+\(pay))"
        winNext = s.photo ? "클래스로 돌아가기" : "다음 클래스"
        S?.pay = pay
        save(); refreshStat()
        if s.secret {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { self.snd.gs("reveal_leg"); self.confettiID += 1 }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.95) { self.confettiID += 1 }
            legend = (pn, pay)
        }
    }

    func restoreWinTexts() {
        guard let s = S, s.finished else { return }
        let pn = s.name.components(separatedBy: " · ").last ?? s.name
        winText = "\(pn) 완료!"
        winMsg = s.photo && !s.secret ? "세상에 하나뿐인 내 사진 도안 완성! 진짜 작품이야" : (D.msg[pn] ?? "한 알 한 알 다 채웠어! 오늘도 멋지게 해냈어")
        winGem = "💎\(gems) (+\(s.pay))"
        winNext = s.photo ? "클래스로 돌아가기" : "다음 클래스"
    }

    // MARK: photo collection
    func collection() -> [ColItem] {
        guard let d = try? Data(contentsOf: Game.colURL), let L = try? JSONDecoder().decode([ColItem].self, from: d) else { return [] }
        return L
    }
    func addToCollection(_ s: Board) {
        var L = collection()
        L.insert(ColItem(w: s.w, h: s.h, c: s.tgt, t: Date().timeIntervalSince1970 * 1000), at: 0)
        if let d = try? JSONEncoder().encode(Array(L.prefix(200))) { try? d.write(to: Game.colURL, options: .atomic) }
    }

    // MARK: aegyo (shelf +12)
    func aegyoPassed() -> [Int] {
        let a = addSlots(12); save(); trayArrive = Dictionary(uniqueKeysWithValues: a.map { ($0, now()) }); refreshStat(); kick()
        return a
    }

    // MARK: capsule machine
    static let COST = 40, REFUND = 10
    var prizesLeft: [Prize] { D.prizes.filter { !owned.contains($0.k) } }
    func rollPrize() -> Prize? {
        let left = prizesLeft
        let O = D.odds.filter { o in left.contains { $0.tier == o.0 } }
        guard !O.isEmpty else { return nil }
        let tot = O.reduce(0) { $0 + $1.1 }
        var r = Double.random(in: 0..<Double(tot)), t = O[0].0
        for (k, w) in O { if r < Double(w) { t = k; break }; r -= Double(w) }
        let L = left.filter { $0.tier == t }
        return L.isEmpty ? left.first : pick(L)
    }
    /// pays and rolls; returns the prize and whether it is new
    func pull() -> (Prize, Bool)? {
        guard gems >= Game.COST, let p = rollPrize() else { return nil }
        gems -= Game.COST
        let isNew = !owned.contains(p.k)
        if isNew { owned.append(p.k) } else { gems += Game.REFUND }
        save()
        return (p, isNew)
    }
    func usePrize(_ p: Prize) {
        switch p.t {
        case "style": style = p.k
        case "put": sndPut = p.k; for i in 0..<4 { snd.previewPut(p.k, delay: Double(i) * 0.09) }
        case "done": sndDone = p.k; snd.previewDone(p.k)
        case "lift": sndLift = p.k; snd.previewLift(p.k, n: 3)
        case "shelf": shelf = String(p.k.dropFirst(3))
        case "effect": effect = String(p.k.dropFirst(3)); confettiID += 1
        case "theme": theme = p.k
        default: break
        }
        save(); kick(); toast("\(p.n) 장착!")
    }

    // MARK: save code (same format as the web / Android game, so progress moves between phones)
    static func ckSum(_ t: String) -> String {
        var h: UInt32 = 7
        for u in t.utf16 { h = h &* 31 &+ UInt32(u) }
        let s = String(h, radix: 36)
        let last4 = String(s.suffix(4))
        return String(repeating: "0", count: max(0, 4 - last4.count)) + last4
    }
    static func ranges(_ a: [Int]) -> String {
        let s = Array(Set(a)).sorted()
        var o: [[Int]] = []
        for n in s { if let L = o.last, L[1] == n - 1 { o[o.count - 1][1] = n } else { o.append([n, n]) } }
        return o.map { $0[0] == $0[1] ? "\($0[0])" : "\($0[0])~\($0[1])" }.joined(separator: ",")
    }
    static func unranges(_ t: String) -> [Int] {
        t.split(separator: ",").flatMap { p -> [Int] in
            let ab = p.split(separator: "~").map { Int($0) ?? 0 }
            if ab.count == 2, ab[1] >= ab[0] { return Array(ab[0]...ab[1]) }
            return ab.isEmpty ? [] : [ab[0]]
        }.filter { $0 > 0 }
    }
    func makeCode() -> String {
        let o: [String: Any] = ["v": 1, "c": Game.ranges(cleared), "lv": lv, "done": done, "gems": gems, "owned": owned, "style": style,
                                "sndLift": sndLift, "sndPut": sndPut, "sndDone": sndDone, "theme": theme, "shelf": shelf, "effect": effect,
                                "placedLook": placedLook, "vs": vs, "vb": vb]
        let json = (try? JSONSerialization.data(withJSONObject: o)) ?? Data()
        let b = json.base64EncodedString()
        return "CLZ1-\(b)-\(Game.ckSum(b))"
    }
    static func readCode(_ t: String) -> [String: Any]? {
        let s = t.components(separatedBy: .whitespacesAndNewlines).joined()
        guard let re = try? NSRegularExpression(pattern: "CLZ1-([A-Za-z0-9+/=]+)-([0-9a-z]{4})"),
              let m = re.firstMatch(in: s, range: NSRange(s.startIndex..., in: s)),
              let r1 = Range(m.range(at: 1), in: s), let r2 = Range(m.range(at: 2), in: s) else { return nil }
        let b = String(s[r1])
        guard ckSum(b) == String(s[r2]), let d = Data(base64Encoded: b),
              let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any], (o["v"] as? Int) == 1 else { return nil }
        return o
    }
    func applyCode(_ o: [String: Any]) {
        lv = max(1, (o["lv"] as? Int) ?? 1); done = (o["done"] as? Int) ?? 0; gems = max(0, (o["gems"] as? Int) ?? 0)
        owned = ((o["owned"] as? [Any]) ?? []).compactMap { $0 as? String }
        cleared = Game.unranges((o["c"] as? String) ?? "")
        if let v = o["style"] as? String, D.styles.contains(where: { $0.k == v }) { style = v }
        if let v = o["sndPut"] as? String, D.puts.contains(where: { $0.0 == v }) { sndPut = v }
        if let v = o["sndLift"] as? String, D.lifts.contains(where: { $0.0 == v }) { sndLift = v }
        if let v = o["sndDone"] as? String, D.dones.contains(where: { $0.0 == v }) { sndDone = v }
        if let v = o["theme"] as? String { theme = v }
        if let v = o["shelf"] as? String { shelf = v }
        if let v = o["effect"] as? String { effect = v }
        if let v = o["placedLook"] as? String, D.placed.contains(where: { $0.0 == v }) { placedLook = v }
        if let v = o["vs"] as? Double { vs = min(1, max(0, v)) }
        if let v = o["vb"] as? Double { vb = min(1, max(0, v)) }
        stash = nil
        startLevel(builtin(), LevelGen.fracFor(lv))
    }
}
