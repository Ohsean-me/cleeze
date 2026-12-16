import SwiftUI
import UIKit

struct RootView: View {
    @EnvironmentObject var game: Game
    @Environment(\.colorScheme) var scheme
    var body: some View {
        let L = game.look
        ZStack {
            Color(L.bg).ignoresSafeArea()
            GameScreen()
            ConfettiView(trigger: game.confettiID)
            ToastView()
            if game.showStart { StartView().transition(.asymmetric(insertion: .opacity, removal: .opacity.combined(with: .scale(scale: 1.15)))) }
            if game.menuOpen { MenuView() }
            if game.gachaOpen { GachaView() }
            if game.classesOpen { ClassesView() }
            if game.photosOpen { PhotosView() }
            if game.photoMakerOpen { PhotoMakerView() }
            if game.aegyoOpen { AegyoView() }
            if game.codeOpen { SaveCodeView() }
            if game.legend != nil { LegendView() }
        }
        .preferredColorScheme(game.theme == "night" ? .dark : nil)
        .onAppear { game.restoreWinTexts() }
        .onChange(of: scheme) { _ in game.kick() }
    }
}

// MARK: game screen: top bar, board + shelf, shelf footer / finished panel
struct GameScreen: View {
    @EnvironmentObject var game: Game
    @State private var zoomed = false
    @State private var leftBounce = false
    var body: some View {
        let L = game.look
        VStack(spacing: 8) {
            topBar(L)
            GeometryReader { geo in
                let m = BoardView.shelf(width: geo.size.width)
                ZStack(alignment: .bottom) {
                    BoardRep(game: game, trayRev: game.trayRev, styleKey: game.style + game.placedLook + game.shelf + game.theme)
                    if game.S?.finished == true {
                        WinPanel().frame(width: geo.size.width).padding(.bottom, 5)
                    } else {
                        footer(L).frame(width: geo.size.width - 16, height: 40).padding(.bottom, 5 + 6)
                    }
                }
                .frame(width: geo.size.width, height: geo.size.height)
                .onAppear { _ = m }
            }
        }
        .padding(.horizontal, 12)
        .padding(.top, 6)
        .padding(.bottom, 10)
        .frame(maxWidth: 620)
        .onReceive(NotificationCenter.default.publisher(for: .cleezeZoom)) { n in zoomed = (n.object as? Bool) ?? false }
    }

    @ViewBuilder func topBar(_ L: Look) -> some View {
        HStack(spacing: 10) {
            Button { game.ui(); game.menuOpen = true } label: {
                Image(systemName: "gearshape.fill").font(.system(size: 20)).foregroundColor(.white).frame(width: 40, height: 40)
            }
            .background(RoundedRectangle(cornerRadius: 14).fill(Color(hex: "#ffb98a")))
            .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color(hex: "#f39a63"), lineWidth: 2))
            .accessibilityLabel("메뉴")
            Button { game.ui(); withAnimation(.easeOut(duration: 0.35)) { game.showStart = true } } label: {
                Image(systemName: "house.fill").font(.system(size: 18)).foregroundColor(.white).frame(width: 40, height: 40)
            }
            .background(RoundedRectangle(cornerRadius: 14).fill(Color(hex: "#9fd8ff")))
            .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color(hex: "#6fbbe8"), lineWidth: 2))
            .accessibilityLabel("시작화면")
            if let si = game.selInfo, si.n > 0 {
                Spacer(minLength: 0)
                HStack(spacing: 6) {
                    BeadImage(st: game.style, ci: si.color).frame(width: 24, height: 24)
                    Text("\(GameData.shared.pal[si.color].name) \(si.n)개").font(Fonts.jua(15)).lineLimit(1)
                }
                .padding(.leading, 6).padding(.trailing, 12).padding(.vertical, 4)
                .foregroundColor(Color(L.panel))
                .background(Capsule().fill(Color(L.ink)).shadow(color: .black.opacity(0.15), radius: 0, x: 0, y: 3))
                Spacer(minLength: 0)
            } else {
                Text(game.S?.name ?? "").font(Fonts.jua(17)).foregroundColor(Color(L.ink)).lineLimit(1).truncationMode(.tail)
                Spacer(minLength: 0)
            }
            Text(game.leftNow > 0 ? "남은 비즈 \(game.leftNow)" : "완성!").font(Fonts.jua(17)).foregroundColor(Color(L.acc)).lineLimit(1)
                .scaleEffect(leftBounce ? 1.15 : 1)
                .onChange(of: game.leftNow) { _ in withAnimation(.easeOut(duration: 0.12)) { leftBounce = true }; DispatchQueue.main.asyncAfter(deadline: .now() + 0.14) { withAnimation(.interpolatingSpring(stiffness: 300, damping: 10)) { leftBounce = false } } }
                .fixedSize()
            Button(zoomed ? "축소" : "확대") { game.ui(); NotificationCenter.default.post(name: .cleezeZoomToggle, object: nil) }
                .buttonStyle(PillButton(height: 38, font: 15)).fixedSize()
        }
        .frame(height: 44)
    }

    @ViewBuilder func footer(_ L: Look) -> some View {
        let used = game.S?.tray.filter { $0 >= 0 }.count ?? 0, all = game.S?.tray.count ?? BASE
        let _ = game.trayRev
        HStack {
            Text("\(used)/\(all)칸").font(Fonts.dodum(13)).foregroundColor(footColor(L))
            Spacer()
            Button(all >= MAXSLOTS ? "최대 6줄" : "애교로 +칸") { if all < MAXSLOTS { game.ui(); game.aegyoOpen = true } }
                .buttonStyle(PillButton(kind: .mint, height: 34, font: 15)).disabled(all >= MAXSLOTS).opacity(all >= MAXSLOTS ? 0.4 : 1)
        }
    }
    func footColor(_ L: Look) -> Color {
        switch game.shelf { case "wood": return Color(hex: "#fff3e3"); case "starry": return Color(hex: "#d9d6ff"); case "cloud": return Color(hex: "#5b86a8"); default: return Color(L.soft) }
    }
}

struct WinPanel: View {
    @EnvironmentObject var game: Game
    @State private var pop = false
    var body: some View {
        let L = game.look
        VStack(spacing: 12) {
            Text(game.winText).font(Fonts.jua(22)).foregroundColor(Color(L.acc)).multilineTextAlignment(.center)
            Text(game.winMsg).font(Fonts.plex(16)).foregroundColor(Color(L.ink)).multilineTextAlignment(.center).lineSpacing(4).frame(maxWidth: 340).padding(.top, -4)
            Text(game.winGem).font(Fonts.dodum(13)).foregroundColor(Color(L.soft)).padding(.top, -6)
            Button(game.winNext) { game.nextLevel() }.buttonStyle(PillButton(kind: .pri, height: 50, font: 19)).frame(minWidth: 140)
        }
        .padding(.vertical, 20).padding(.horizontal, 12)
        .frame(maxWidth: .infinity)
        .background(RoundedRectangle(cornerRadius: 20).fill(Color(L.panel)).shadow(color: Color(L.line), radius: 0, x: 0, y: 5))
        .scaleEffect(pop ? 1 : 0.85)
        .onAppear { withAnimation(.interpolatingSpring(stiffness: 280, damping: 9)) { pop = true } }
    }
}

// MARK: toast: slides in from the left, below the top bar
struct ToastView: View {
    @EnvironmentObject var game: Game
    @State private var shown = false
    @State private var text = ""
    @State private var token = 0
    var body: some View {
        let L = game.look
        VStack {
            HStack {
                Text(text).font(Fonts.jua(17)).foregroundColor(Color(L.panel))
                    .padding(.vertical, 10).padding(.leading, 16).padding(.trailing, 20)
                    .background(UnevenCapsule().fill(Color(L.ink)))
                    .offset(x: shown ? 0 : -UIScreen.main.bounds.width)
                Spacer(minLength: 30)
            }
            .padding(.top, 58)
            Spacer()
        }
        .allowsHitTesting(false)
        .onChange(of: game.toastID) { _ in
            text = game.toastText ?? ""
            token += 1; let my = token
            withAnimation(.interpolatingSpring(stiffness: 170, damping: 15)) { shown = true }
            DispatchQueue.main.asyncAfter(deadline: .now() + 2.2) { if my == token { withAnimation(.easeIn(duration: 0.3)) { shown = false } } }
        }
    }
}
struct UnevenCapsule: Shape {
    func path(in r: CGRect) -> Path {
        let h = r.height / 2
        var p = Path()
        p.move(to: CGPoint(x: r.minX, y: r.minY)); p.addLine(to: CGPoint(x: r.maxX - h, y: r.minY))
        p.addArc(center: CGPoint(x: r.maxX - h, y: r.midY), radius: h, startAngle: .degrees(-90), endAngle: .degrees(90), clockwise: false)
        p.addLine(to: CGPoint(x: r.minX, y: r.maxY)); p.closeSubpath()
        return p
    }
}

// MARK: confetti (finish effects are capsule prizes)
struct ConfettiView: View {
    let trigger: Int
    @EnvironmentObject var game: Game
    struct P { var x: CGFloat; var dx: CGFloat; var dur: Double; var delay: Double; var c: Int; var rot: Double }
    @State private var parts: [P] = []
    @State private var t0 = Date()
    var body: some View {
        TimelineView(.animation(paused: parts.isEmpty)) { tl in
            Canvas { ctx, size in
                let t = tl.date.timeIntervalSince(t0)
                for p in parts {
                    let u = (t - p.delay) / p.dur
                    if u < 0 || u > 1 { continue }
                    draw(&ctx, size, p, u)
                }
            }
        }
        .allowsHitTesting(false)
        .ignoresSafeArea()
        .onChange(of: trigger) { _ in burst() }
    }
    func burst() {
        guard let s = game.S else { return }
        let cols = Array(Set(s.tgt)).filter { $0 >= 0 }
        guard !cols.isEmpty else { return }
        t0 = Date()
        parts = (0..<40).map { k in P(x: .random(in: 0...1), dx: .random(in: -60...60), dur: 1.6 + .random(in: 0...1.6), delay: .random(in: 0...0.5), c: cols[k % cols.count], rot: .random(in: 0...1)) }
        DispatchQueue.main.asyncAfter(deadline: .now() + 4) { if Date().timeIntervalSince(t0) >= 3.9 { parts = [] } }
    }
    func draw(_ ctx: inout GraphicsContext, _ size: CGSize, _ p: P, _ u: Double) {
        let D = GameData.shared, col = Color(D.palColor[p.c]), fx = game.effect
        let rising = fx == "bubbles"
        let y = rising ? size.height * 1.05 - (size.height * 1.15) * u : -20 + (size.height * 1.05 + 20) * u
        let x = p.x * size.width + p.dx * u
        var c = ctx
        c.translateBy(x: x, y: y)
        c.rotate(by: .degrees(rising ? 0 : 540 * u))
        switch fx {
        case "hearts":
            var h = Path(); h.move(to: CGPoint(x: 0, y: 7)); h.addCurve(to: CGPoint(x: 0, y: -3), control1: CGPoint(x: -10, y: 0), control2: CGPoint(x: -6, y: -9))
            h.addCurve(to: CGPoint(x: 0, y: 7), control1: CGPoint(x: 6, y: -9), control2: CGPoint(x: 10, y: 0)); c.fill(h, with: .color(col))
        case "stars":
            var s = Path(); for k in 0..<10 { let a = -Double.pi / 2 + Double(k) * .pi / 5, q = k % 2 == 1 ? 4.0 : 9.0; let pt = CGPoint(x: cos(a) * q, y: sin(a) * q); if k == 0 { s.move(to: pt) } else { s.addLine(to: pt) } }; s.closeSubpath(); c.fill(s, with: .color(col))
        case "bubbles":
            let r = CGRect(x: -9, y: -9, width: 18, height: 18)
            c.fill(Path(ellipseIn: r), with: .color(.white.opacity(0.25))); c.stroke(Path(ellipseIn: r), with: .color(col.opacity(0.8)), lineWidth: 2)
        case "petals":
            var pe = Path(); pe.move(to: CGPoint(x: -7, y: 5)); pe.addQuadCurve(to: CGPoint(x: 7, y: -5), control: CGPoint(x: -7, y: -5)); pe.addQuadCurve(to: CGPoint(x: -7, y: 5), control: CGPoint(x: 7, y: 5)); c.fill(pe, with: .color(col))
        case "beads":
            if let img = D.bead(game.style, p.c) { c.draw(Image(uiImage: img), in: CGRect(x: -11, y: -11, width: 22, height: 22)) }
        default:
            c.fill(Path(ellipseIn: CGRect(x: -8, y: -8, width: 16, height: 16)), with: .color(col))
            c.fill(Path(ellipseIn: CGRect(x: -5, y: -6, width: 6, height: 5)), with: .color(.white.opacity(0.6)))
        }
    }
}

// MARK: start screen: hopping beads, play / continue
struct StartView: View {
    @EnvironmentObject var game: Game
    @State private var hop = false
    @State private var bob = false
    var body: some View {
        let L = game.look
        ZStack {
            RadialGradient(colors: [Color(hex: game.look.night || UITraitCollection.current.userInterfaceStyle == .dark ? "#45284f" : "#fff4f8"), Color(L.bg)],
                           center: UnitPoint(x: 0.5, y: 0.35), startRadius: 0, endRadius: UIScreen.main.bounds.height * 0.5).ignoresSafeArea()
            VStack(spacing: 14) {
                HStack(spacing: 6) {
                    ForEach(Array([6, 2, 12, 9, 7, 5, 3].enumerated()), id: \.offset) { k, c in
                        HopBead(style: game.style, ci: c, delay: Double(k) * 0.09)
                    }
                }
                Text("Cleeze").font(Fonts.jua(72)).foregroundColor(Color(L.acc))
                    .shadow(color: Color(hex: UITraitCollection.current.userInterfaceStyle == .dark ? "#6a2d55" : "#ffc2d8"), radius: 0, x: 0, y: 5)
                    .rotationEffect(.degrees(bob ? 2 : -2)).offset(y: bob ? -6 : 0)
                    .animation(.easeInOut(duration: 1.2).repeatForever(autoreverses: true), value: bob)
                Text("비즈 콕콕, 귀염뽀짝 힐링 컬러링").font(Fonts.gothic(16)).foregroundColor(Color(L.soft)).padding(.bottom, 18)
                Button(playLabel) { start() }.buttonStyle(PillButton(kind: .pri, height: 54, font: 21)).frame(minWidth: 230)
                Button("내 사진으로 만들기") { start(); DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { game.photoMakerOpen = true } }
                    .buttonStyle(PillButton(height: 54, font: 21)).frame(minWidth: 230)
                Button { game.ui(); game.gachaOpen = true } label: {
                    HStack(spacing: 4) { Text("뽑기"); Text("💎 \(game.gems)").font(Fonts.jua(18)).padding(.horizontal, 8).background(Capsule().fill(Color.white.opacity(0.55))) }
                }.buttonStyle(PillButton(kind: .mint, height: 54, font: 21)).frame(minWidth: 230)
                Button("클래스 컬렉션") { game.ui(); game.classesOpen = true }.buttonStyle(PillButton(height: 54, font: 21)).frame(minWidth: 230)
                Button("사진 컬렉션") { game.ui(); game.photosOpen = true }.buttonStyle(PillButton(height: 54, font: 21)).frame(minWidth: 230)
            }
            .padding(24)
        }
        .onAppear { bob = true }
    }
    var playLabel: String {
        guard let s = game.S else { return "클래스 \(game.lv) 시작" }
        if s.photo { return "사진 도안 이어하기" }
        return game.leftNow < s.total ? "이어하기 · 클래스 \(game.lv)" : "클래스 \(game.lv) 시작"
    }
    func start() {
        Sound.shared.start(); game.snd.magic()
        withAnimation(.easeIn(duration: 0.4)) { game.showStart = false }
        if game.done == 0 && game.cleared.isEmpty && !UserDefaults.standard.bool(forKey: "cleeze.tip") {
            UserDefaults.standard.set(true, forKey: "cleeze.tip")
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { game.toast("비즈를 톡 집어서 선반이나 같은 배경색 빈자리에 놓아줘") }
        }
        game.kick()
    }
}

struct HopBead: View {
    let style: String, ci: Int, delay: Double
    @State private var t0 = Date()
    var body: some View {
        TimelineView(.animation) { tl in
            let u = (tl.date.timeIntervalSince(t0) - delay).truncatingRemainder(dividingBy: 1.1) / 1.1
            let (dy, sx, sy) = HopBead.hop(u < 0 ? u + 1 : u)
            BeadImage(st: style, ci: ci).frame(width: 34 * 1.12, height: 34 * 1.12)
                .scaleEffect(x: sx, y: sy, anchor: .bottom).offset(y: dy).frame(width: 34, height: 34)
        }
    }
    // @keyframes hop{0%,100%{translateY(0) scale(1)}12%{translateY(2px) scale(1.15,.85)}40%{translateY(-20px) scale(.92,1.1)}70%{translateY(0) scale(1.08,.94)}}
    static func hop(_ u: Double) -> (CGFloat, CGFloat, CGFloat) {
        let k: [(Double, CGFloat, CGFloat, CGFloat)] = [(0, 0, 1, 1), (0.12, 2, 1.15, 0.85), (0.4, -20, 0.92, 1.1), (0.7, 0, 1.08, 0.94), (1, 0, 1, 1)]
        for i in 1..<k.count where u <= k[i].0 {
            let a = k[i - 1], b = k[i], p = CGFloat((u - a.0) / (b.0 - a.0)), e = p * p * (3 - 2 * p)
            return (a.1 + (b.1 - a.1) * e, a.2 + (b.2 - a.2) * e, a.3 + (b.3 - a.3) * e)
        }
        return (0, 1, 1)
    }
}
