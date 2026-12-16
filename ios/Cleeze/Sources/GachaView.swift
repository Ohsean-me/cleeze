import SwiftUI
import UIKit

/// Capsule machine: crank the knob -> a capsule (colour = rarity) pops out -> tap it 3 times -> it bursts open.
struct GachaView: View {
    @EnvironmentObject var game: Game
    enum Stage { case idle, crank, tap, open, done }
    @State private var stage: Stage = .idle
    @State private var prize: Prize? = nil
    @State private var isNew = false
    @State private var taps = 0
    @State private var hint = "손잡이를 돌려봐!"
    @State private var pulse = true
    @State private var knobRot: Double = 0
    @State private var shake = false
    @State private var tease = false
    @State private var dim = false
    @State private var scatter = false
    @State private var capShown = false
    @State private var capY: CGFloat = 170
    @State private var capScale: CGFloat = 0.4
    @State private var capRot: Double = 0
    @State private var capWiggle: Double = 0
    @State private var capColor = Color(hex: "#ff9cc4")
    @State private var halvesOff = false
    @State private var flash = false
    @State private var showRes = false
    @State private var used = false
    @State private var bursts: [Burst] = []
    @State private var timers: [DispatchWorkItem] = []
    @State private var spin = false

    struct Burst: Identifiable { let id = UUID(); var dx: CGFloat; var dy: CGFloat; var s: CGFloat; var c: Color; var kind: Int; var bead: Int; var d: Double; var r: Double; var go = false }
    static let CAPC = ["#ff9cc4", "#8fe3c7", "#9fd4ff", "#ffe27a", "#c9b3ff", "#ffb98a"]

    var body: some View {
        let L = game.look
        Overlay(close: close) {
            Card {
                VStack(spacing: 0) {
                    Text("캡슐 뽑기").font(Fonts.jua(28)).foregroundColor(Color(L.ink)).padding(.bottom, 12)
                    Text("💎 \(game.gems) · 한 번에 40개 · 모은 것 \(GameData.shared.prizes.filter { game.owned.contains($0.k) }.count) / \(GameData.shared.prizes.count)")
                        .font(Fonts.dodum(15)).foregroundColor(Color(L.soft)).padding(.bottom, 8)
                    HStack(spacing: 6) {
                        odds("일반 60%", Color(hex: "#e3e0e6"), Color(hex: "#6d6874"))
                        odds("레어 29%", Color(hex: "#ffd75e"), Color(hex: "#7a4a00"))
                        odds("특수 10%", Color(hex: "#a77bf0"), .white)
                        odds("전설 1%", Color(hex: "#ff7ab6"), .white)
                    }
                    stageView(L).frame(width: 260, height: 316, alignment: .topLeading)
                    Text(hint).font(Fonts.jua(17)).foregroundColor(Color(L.acc)).frame(minHeight: 22)
                        .scaleEffect(pulse ? 1.08 : 1).animation(pulse ? .easeInOut(duration: 0.5).repeatForever(autoreverses: true) : .default, value: pulse)
                    HStack(spacing: 8) {
                        Button(stage == .done ? "한 번 더 💎\(Game.COST)" : "뽑기 💎\(Game.COST)") { pull() }
                            .buttonStyle(PillButton(kind: .pri)).disabled(!canPull).opacity(canPull ? 1 : 0.4)
                        Button("닫기") { close() }.buttonStyle(PillButton())
                    }
                    .padding(.top, 12)
                }
                .frame(maxWidth: .infinity)
            }
        }
        .onAppear { reset() }
    }
    var canPull: Bool { (stage == .idle || stage == .done) && game.gems >= Game.COST && !game.prizesLeft.isEmpty }

    func odds(_ t: String, _ bg: Color, _ fg: Color) -> some View {
        Text(t).font(Fonts.jua(12)).padding(.horizontal, 7).padding(.vertical, 1).foregroundColor(fg).background(Capsule().fill(bg))
    }

    @ViewBuilder func stageView(_ L: Look) -> some View {
        let dark = UITraitCollection.current.userInterfaceStyle == .dark
        ZStack(alignment: .topLeading) {
            // machine
            ZStack(alignment: .topLeading) {
                // dome with capsules
                ZStack(alignment: .topLeading) {
                    UnevenRoundedRect(tl: 90, tr: 90, bl: 20, br: 20).fill(dark ? Color.white.opacity(0.12) : Color.white.opacity(0.75))
                    ForEach(0..<11, id: \.self) { k in
                        let c = Color(hex: GachaView.CAPC[k % 6]), r = Double((k * 67) % 360)
                        let lx: CGFloat = 180 * (0.06 + CGFloat(k % 5) * 0.18 + (k > 4 && k < 10 ? 0.08 : 0)), ty: CGFloat = 150 * (k < 5 ? 0.62 : k < 10 ? 0.40 : 0.20)
                        Ball(c: c).frame(width: 30, height: 30)
                            .rotationEffect(.degrees(scatter ? Double.random(in: 0...360) : r))
                            .offset(x: lx + (scatter ? CGFloat.random(in: -20...20) : 0), y: ty + (scatter ? CGFloat.random(in: -46...0) : 0))
                            .animation(.interpolatingSpring(stiffness: 220, damping: 10), value: scatter)
                    }
                    Ellipse().fill(Color.white.opacity(0.7)).frame(width: 34, height: 60).rotationEffect(.degrees(25)).offset(x: 22, y: 16)
                }
                .frame(width: 180, height: 150, alignment: .topLeading)
                .clipShape(UnevenRoundedRect(tl: 90, tr: 90, bl: 20, br: 20))
                .overlay(UnevenRoundedRect(tl: 90, tr: 90, bl: 20, br: 20).stroke(tease ? Color(hex: "#ffd23f") : Color(L.acc), lineWidth: 4))
                .shadow(color: tease ? Color(hex: "#ff7ab6") : .clear, radius: 12)
                .offset(x: 10)
                // body + knob + chute
                ZStack(alignment: .topLeading) {
                    UnevenRoundedRect(tl: 12, tr: 12, bl: 22, br: 22).fill(Color(hex: dark ? "#7a1f45" : "#d93d75")).offset(y: 6)
                    UnevenRoundedRect(tl: 12, tr: 12, bl: 22, br: 22).fill(Color(L.acc))
                    UnevenRoundedRect(tl: 12, tr: 12, bl: 6, br: 6).fill(Color.black.opacity(0.28)).frame(width: 46, height: 26).offset(x: 52, y: 80 - 8 - 26)
                    Button { pull() } label: {
                        ZStack {
                            Circle().fill(Color.white).shadow(color: .black.opacity(0.18), radius: 0, y: 3)
                            Circle().stroke(Color(hex: dark ? "#7a1f45" : "#d93d75"), lineWidth: 3)
                            RoundedRectangle(cornerRadius: 4).fill(Color(L.acc)).frame(width: 8, height: 26).offset(y: -3 - 3 + 1)
                        }
                        .frame(width: 38, height: 38)
                        .rotationEffect(.degrees(knobRot))
                        .animation(.interpolatingSpring(stiffness: 240, damping: 9), value: knobRot)
                    }
                    .buttonStyle(.plain)
                    .offset(x: 56, y: 6)
                    .disabled(!(stage == .idle || stage == .done))
                }
                .frame(width: 150, height: 80, alignment: .topLeading)
                .offset(x: 25, y: 146)
            }
            .frame(width: 200, height: 230, alignment: .topLeading)
            .offset(x: 30)
            .opacity(dim ? 0.25 : 1).blur(radius: dim ? 2 : 0)
            .rotationEffect(.degrees(shake ? 3 : 0))
            .animation(shake ? .easeInOut(duration: 0.11).repeatCount(8, autoreverses: true) : .easeOut(duration: 0.3), value: shake)
            .animation(.easeOut(duration: 0.4), value: dim)

            // capsule
            if capShown {
                Capsule64(color: capColor, tier: prize?.tier ?? "nor", halvesOff: halvesOff)
                    .rotationEffect(.degrees(capWiggle))
                    .scaleEffect(capScale)
                    .rotationEffect(.degrees(capRot))
                    .frame(width: 64, height: 64)
                    .contentShape(Rectangle())
                    .offset(x: 98, y: capY)
                    .onTapGesture { tapCap() }
                    .zIndex(2)
            }
            // burst particles
            ForEach(bursts) { b in
                Group {
                    if b.kind == 0 { Text("✦").font(.system(size: b.s + 6)).foregroundColor(b.c) }
                    else if b.kind == 1, let img = GameData.shared.bead(game.style, b.bead) { Image(uiImage: img).resizable().frame(width: b.s, height: b.s) }
                    else { Circle().fill(b.c).frame(width: b.s * 0.7, height: b.s * 0.7) }
                }
                .scaleEffect(b.go ? 1 : 0.3).rotationEffect(.degrees(b.go ? b.r : 0))
                .offset(x: b.go ? b.dx : 0, y: b.go ? b.dy : 0)
                .opacity(b.go ? 0 : 1)
                .animation(.timingCurve(0.15, 0.8, 0.3, 1, duration: b.d), value: b.go)
                .position(x: 130, y: 112)
                .zIndex(4)
            }
            if flash {
                Circle().fill(RadialGradient(colors: flashColors, center: .center, startRadius: 0, endRadius: 20)).frame(width: 40, height: 40)
                    .scaleEffect(flash ? 9 : 0.2).opacity(flash ? 0 : 1)
                    .animation(.easeOut(duration: 0.55), value: flash)
                    .position(x: 130, y: 110).zIndex(3)
            }
            if showRes, let p = prize { result(p, L).frame(width: 260, height: 316).zIndex(3) }
        }
    }
    var flashColors: [Color] {
        switch prize?.tier { case "sp": return [.white, Color(hex: "#c9b0ff")]; case "leg": return [.white, Color(hex: "#ffd23f"), Color(hex: "#ff7ab6")]; case "rare": return [.white, Color(hex: "#ffe680")]; default: return [.white, .white] }
    }

    @ViewBuilder func result(_ p: Prize, _ L: Look) -> some View {
        let D = GameData.shared
        let tier = p.tier, info = D.tierInfo[tier] ?? ("일반", "#ffc4da")
        let border: Color = tier == "rare" ? Color(hex: "#ffcd3c") : tier == "sp" ? Color(hex: "#a77bf0") : tier == "leg" ? Color(hex: "#ff7ab6") : Color(L.line)
        ZStack {
            Rays(tier: tier).frame(width: 420, height: 420).rotationEffect(.degrees(spin ? 360 : 0))
                .animation(.linear(duration: tier == "leg" ? 5 : 8).repeatForever(autoreverses: false), value: spin)
                .opacity(0.8).allowsHitTesting(false)
            VStack(spacing: 2) {
                tierTag(tier, info.0)
                art(p).padding(.vertical, 4)
                Text(p.label).font(Fonts.dodum(13)).foregroundColor(Color(L.soft))
                Text(p.n).font(Fonts.jua(22)).foregroundColor(Color(L.ink))
                if isNew { Text("NEW!").font(Fonts.jua(20)).foregroundColor(Color(L.acc)) }
                else { Text("이미 있어서 💎\(Game.REFUND) 돌려받았어").font(Fonts.dodum(14)).foregroundColor(Color(L.soft)) }
                if isNew && !used {
                    Button(p.t == "secret" ? "바로 해보기" : "바로 쓰기") { use(p) }.buttonStyle(PillButton(kind: .mint)).padding(.top, 2)
                }
            }
            .padding(.vertical, 10).padding(.horizontal, 16).frame(minWidth: 190)
            .background(RoundedRectangle(cornerRadius: 22).fill(Color(L.panel)).shadow(color: .black.opacity(0.08), radius: 0, y: 8))
            .overlay(RoundedRectangle(cornerRadius: 22).stroke(border, lineWidth: 4))
            .transition(.scale(scale: 0).combined(with: .opacity))
        }
        .onAppear { spin = true }
    }
    func tierTag(_ tier: String, _ name: String) -> some View {
        let fg: Color = tier == "rare" ? Color(hex: "#7a4a00") : tier == "nor" ? Color(hex: "#6d6874") : .white
        let bg: AnyView = tier == "rare" ? AnyView(LinearGradient(colors: [Color(hex: "#ffe680"), Color(hex: "#ffb21f")], startPoint: .topLeading, endPoint: .bottomTrailing))
            : tier == "sp" ? AnyView(LinearGradient(colors: [Color(hex: "#c9b0ff"), Color(hex: "#8c5ce6")], startPoint: .topLeading, endPoint: .bottomTrailing))
            : tier == "leg" ? AnyView(LinearGradient(colors: ["#ff7ab6", "#ffd23f", "#7be3a6", "#7ad7ff", "#b48cff"].map { Color(hex: $0) }, startPoint: .leading, endPoint: .trailing))
            : AnyView(Color(hex: "#e3e0e6"))
        return Text(name).font(Fonts.jua(16)).foregroundColor(fg).padding(.horizontal, 14).padding(.vertical, 3).background(bg.clipShape(Capsule()))
    }
    @ViewBuilder func art(_ p: Prize) -> some View {
        let D = GameData.shared
        switch p.t {
        case "style": HStack(spacing: 0) { ForEach([6, 12, 2], id: \.self) { ci in BeadImage(st: p.k, ci: ci).frame(width: 50, height: 50) } }
        case "theme", "shelf": RoundedRectangle(cornerRadius: 12).fill(Color(hex: p.c ?? "#fff")).frame(width: 70, height: 44).overlay(RoundedRectangle(cornerRadius: 12).stroke(Color(game.look.line), lineWidth: 3))
        case "secret": if let i = p.i, i < D.secrets.count { let P = D.secrets[i]; PicImage(w: P.w, h: P.h, cells: P.cells, style: game.style, px: 160).frame(maxWidth: 140, maxHeight: 84) }
        case "effect": Text("✨").font(.system(size: 40))
        default: Text("♪").font(.system(size: 40)).foregroundColor(Color(game.look.acc))
        }
    }

    // MARK: flow (timings from the web game)
    func later(_ ms: Double, _ f: @escaping () -> Void) {
        let w = DispatchWorkItem(block: f); timers.append(w)
        DispatchQueue.main.asyncAfter(deadline: .now() + ms / 1000, execute: w)
    }
    func reset() {
        timers.forEach { $0.cancel() }; timers = []
        stage = .idle; prize = nil; taps = 0; showRes = false; capShown = false; halvesOff = false; flash = false; bursts = []
        dim = false; shake = false; tease = false; scatter = false; used = false; spin = false
        hint = "손잡이를 돌려봐!"; pulse = true
    }
    func close() { reset(); game.gachaOpen = false }

    func pull() {
        Sound.shared.start()
        if !(stage == .idle || stage == .done) { return }
        if game.prizesLeft.isEmpty { game.snd.wrong(); game.toast("뽑기 상품을 전부 모았어! 🎉"); return }
        if game.gems < Game.COST { game.snd.wrong(); game.toast("보석이 \(Game.COST)개 필요해! 판을 깨면 10개씩 받아"); return }
        reset()
        guard let r = game.pull() else { return }
        let (p, n) = r
        prize = p; isNew = n; stage = .crank
        hint = "드르륵 드르륵…"; pulse = false
        shake = true
        for (k, ms) in [0.0, 330, 660].enumerated() {
            later(ms) { knobRot = Double(k + 1) * 120; game.snd.gs("tick"); game.snd.gs("rattle", delay: 0.03); scatter.toggle() }
        }
        if p.tier == "leg" { later(700) { tease = true; game.snd.gs("tease"); hint = "어?! 뭔가 반짝반짝…!" } }
        later(1050) {
            scatter = false
            capColor = Color(hex: GachaView.CAPC.randomElement()!)
            capY = 170; capScale = 0.4; capRot = 0; capShown = true
            game.snd.gs("plop")
            withAnimation(.easeOut(duration: 0.32)) { capY = 236; capScale = 1 }
            later(320) { withAnimation(.easeOut(duration: 0.14)) { capY = 214 } }
            later(460) { withAnimation(.easeIn(duration: 0.14)) { capY = 236 } }
            later(600) { withAnimation(.easeOut(duration: 0.1)) { capY = 230 } }
        }
        later(1900) {
            shake = false; tease = false; dim = true
            game.snd.lift(game.effLift(), n: 3)
            withAnimation(.timingCurve(0.3, 1.3, 0.5, 1, duration: 0.55)) { capY = 84; capScale = 1.9; capRot = 0 }
            stage = .tap; hint = "캡슐을 톡톡 눌러 열어봐! ○○○"; pulse = true
        }
    }

    func tapCap() {
        guard stage == .tap, let p = prize else { return }
        taps += 1
        if taps < 3 {
            game.snd.gs("tap\(taps - 1)")
            withAnimation(.easeInOut(duration: 0.09)) { capWiggle = taps == 1 ? -12 : -22 }
            later(110) { withAnimation(.easeInOut(duration: 0.12)) { capWiggle = taps == 1 ? 10 : 20 } }
            later(250) { withAnimation(.interpolatingSpring(stiffness: 300, damping: 12)) { capWiggle = 0 } }
            burst(p.tier, 4 + taps * 3)
            hint = String(repeating: "톡! ", count: taps) + String(repeating: "●", count: taps) + String(repeating: "○", count: 3 - taps); pulse = false
            return
        }
        stage = .open
        game.snd.gs("tap2"); game.snd.gs("open")
        withAnimation(.timingCurve(0.2, 0.8, 0.3, 1, duration: 0.6)) { halvesOff = true }
        flash = false
        later(10) { flash = true }
        later(600) { flash = false }
        burst(p.tier, p.tier == "leg" ? 46 : p.tier != "nor" ? 34 : 24)
        later(260) { capShown = false; showPrize() }
    }

    func showPrize() {
        guard let p = prize else { return }
        withAnimation(.timingCurve(0.3, 1.7, 0.5, 1, duration: 0.6)) { showRes = true }
        if isNew { game.snd.gs("reveal_\(p.tier)") } else { game.snd.drop() }
        if p.t == "put" { for i in 0..<4 { game.snd.previewPut(p.k, delay: 0.9 + Double(i) * 0.09) } }
        if p.t == "done" { game.snd.previewDone(p.k, delay: 1) }
        if p.t == "lift" { later(900) { game.snd.previewLift(p.k, n: 3) } }
        hint = isNew ? (p.tier == "leg" ? "우와아 전설이야!!" : p.tier == "sp" ? "특수 등급이다!" : p.tier == "rare" ? "반짝반짝 레어!" : "짜잔!") : "아깝다! 다음엔 새 거 나올 거야"
        pulse = false
        stage = .done
    }

    func use(_ p: Prize) {
        if p.t == "secret", let i = p.i { close(); game.playSecret(i); return }
        game.usePrize(p); used = true
    }

    func burst(_ tier: String, _ n: Int) {
        let cols: [String] = tier == "leg" ? ["#ff7ab6", "#ffd23f", "#7be3a6", "#7ad7ff", "#b48cff"] : tier == "sp" ? ["#a77bf0", "#d6c2ff", "#fff", "#7d55d9"]
            : tier == "rare" ? ["#ffcd3c", "#ffe680", "#fff", "#ffb21f"] : ["#ff9cc4", "#8fe3c7", "#9fd4ff", "#ffe27a", "#fff"]
        let beads = [6, 2, 12, 9, 7, 5, 3, 13]
        var add: [Burst] = []
        for k in 0..<n {
            let a = Double.random(in: 0..<(2 * .pi)), r = 70 + Double.random(in: 0..<(tier == "leg" ? 170 : 120))
            add.append(Burst(dx: CGFloat(cos(a) * r), dy: CGFloat(sin(a) * r), s: CGFloat(8 + Double.random(in: 0..<14)), c: Color(hex: cols[k % cols.count]),
                             kind: k % 3, bead: beads[k % beads.count], d: 0.7 + Double.random(in: 0..<0.7), r: Double.random(in: -270..<270)))
        }
        let ids = Set(add.map { $0.id })
        bursts += add
        later(20) { for i in bursts.indices where ids.contains(bursts[i].id) { bursts[i].go = true } }
        later(1600) { bursts.removeAll { ids.contains($0.id) } }
    }
}

struct Ball: View {
    let c: Color
    var body: some View {
        ZStack {
            VStack(spacing: 0) { c; Color.white }.clipShape(Circle())
            Circle().stroke(Color.white.opacity(0.9), lineWidth: 2)
        }
    }
}

struct Capsule64: View {
    let color: Color
    let tier: String
    let halvesOff: Bool
    @State private var glow = 0.0
    var body: some View {
        let top: AnyShapeStyle = tier == "rare" ? AnyShapeStyle(LinearGradient(colors: [Color(hex: "#ffe680"), Color(hex: "#ffb21f"), Color(hex: "#fff1a8")], startPoint: .topLeading, endPoint: .bottomTrailing))
            : tier == "sp" ? AnyShapeStyle(LinearGradient(colors: [Color(hex: "#d6c2ff"), Color(hex: "#8c5ce6"), Color(hex: "#efe5ff")], startPoint: .topLeading, endPoint: .bottomTrailing))
            : tier == "leg" ? AnyShapeStyle(AngularGradient(colors: ["#ff7ab6", "#ffd23f", "#7be3a6", "#7ad7ff", "#b48cff", "#ff7ab6"].map { Color(hex: $0) }, center: .center))
            : AnyShapeStyle(color)
        let glowC: Color = tier == "rare" ? Color(hex: "#ffcd3c") : tier == "sp" ? Color(hex: "#a77bf0") : tier == "leg" ? Color(hex: "#ff7ab6") : .clear
        ZStack(alignment: .top) {
            ZStack(alignment: .topLeading) {
                UnevenRoundedRect(tl: 32, tr: 32, bl: 4, br: 4).fill(top)
                UnevenRoundedRect(tl: 32, tr: 32, bl: 4, br: 4).stroke(Color.white, lineWidth: 3)
                Ellipse().fill(Color.white.opacity(0.75)).frame(width: 14, height: 9).offset(x: 10, y: 6)
            }
            .frame(width: 64, height: 32, alignment: .topLeading)
            .offset(x: halvesOff ? -60 : 0, y: halvesOff ? -90 : 0).rotationEffect(.degrees(halvesOff ? -70 : 0)).opacity(halvesOff ? 0 : 1)
            UnevenRoundedRect(tl: 4, tr: 4, bl: 32, br: 32).fill(Color.white)
                .overlay(UnevenRoundedRect(tl: 4, tr: 4, bl: 32, br: 32).stroke(Color.white, lineWidth: 3))
                .frame(width: 64, height: 32).offset(y: 32)
                .offset(x: halvesOff ? 50 : 0, y: halvesOff ? 80 : 0).rotationEffect(.degrees(halvesOff ? 50 : 0)).opacity(halvesOff ? 0 : 1)
        }
        .frame(width: 64, height: 64, alignment: .top)
        .shadow(color: glowC, radius: 8)
    }
}

struct Rays: View {
    let tier: String
    var body: some View {
        Canvas { ctx, size in
            let c = CGPoint(x: size.width / 2, y: size.height / 2), R = size.width / 2
            let leg = tier == "leg"
            let ray: Color = tier == "rare" ? Color(red: 1, green: 205 / 255, blue: 60 / 255).opacity(0.75) : tier == "sp" ? Color(red: 167 / 255, green: 123 / 255, blue: 240 / 255).opacity(0.7) : Color(red: 1, green: 200 / 255, blue: 225 / 255).opacity(0.8)
            let step = leg ? 15.0 : 24.0, w = leg ? 8.0 : 10.0
            var a = 0.0, k = 0
            while a < 360 {
                var p = Path(); p.move(to: c)
                p.addArc(center: c, radius: R, startAngle: .degrees(a - 90), endAngle: .degrees(a + w - 90), clockwise: false); p.closeSubpath()
                let col: Color = leg ? [Color(hex: "#ff7ab6"), Color(hex: "#ffd23f"), Color(hex: "#7ad7ff")][k % 3] : ray
                ctx.fill(p, with: .color(col))
                a += step; k += 1
            }
        }
        .mask(RadialGradient(colors: [.black, .black, .clear], center: .center, startRadius: 0, endRadius: 210))
    }
}

struct UnevenRoundedRect: Shape {
    var tl: CGFloat, tr: CGFloat, bl: CGFloat, br: CGFloat
    func path(in r: CGRect) -> Path {
        var p = Path()
        p.move(to: CGPoint(x: r.minX + tl, y: r.minY))
        p.addLine(to: CGPoint(x: r.maxX - tr, y: r.minY))
        p.addArc(center: CGPoint(x: r.maxX - tr, y: r.minY + tr), radius: tr, startAngle: .degrees(-90), endAngle: .degrees(0), clockwise: false)
        p.addLine(to: CGPoint(x: r.maxX, y: r.maxY - br))
        p.addArc(center: CGPoint(x: r.maxX - br, y: r.maxY - br), radius: br, startAngle: .degrees(0), endAngle: .degrees(90), clockwise: false)
        p.addLine(to: CGPoint(x: r.minX + bl, y: r.maxY))
        p.addArc(center: CGPoint(x: r.minX + bl, y: r.maxY - bl), radius: bl, startAngle: .degrees(90), endAngle: .degrees(180), clockwise: false)
        p.addLine(to: CGPoint(x: r.minX, y: r.minY + tl))
        p.addArc(center: CGPoint(x: r.minX + tl, y: r.minY + tl), radius: tl, startAngle: .degrees(180), endAngle: .degrees(270), clockwise: false)
        p.closeSubpath()
        return p
    }
}
