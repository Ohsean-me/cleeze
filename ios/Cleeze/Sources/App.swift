import SwiftUI
import UIKit

@main
struct CleezeApp: App {
    @StateObject private var game = Game()
    @Environment(\.scenePhase) private var phase
    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(game)
                .onChange(of: phase) { p in if p != .active { game.save() } else { Sound.shared.start() } }
        }
    }
}

// MARK: shared bits of the web game's look
struct PillButton: ButtonStyle {
    enum Kind { case normal, pri, mint }
    var kind: Kind = .normal
    var height: CGFloat = 44
    var font: CGFloat = 17
    func makeBody(configuration: Configuration) -> some View {
        PillBody(label: configuration.label, pressed: configuration.isPressed, kind: kind, height: height, font: font)
    }
}

struct PillBody<L: View>: View {
    let label: L
    let pressed: Bool
    let kind: PillButton.Kind
    let height: CGFloat
    let font: CGFloat
    @EnvironmentObject var game: Game
    var body: some View {
        let T = game.look
        let bg: Color = kind == .pri ? Color(T.acc) : kind == .mint ? Color(hex: "#6fd8a8") : Color(T.panel)
        let fg: Color = kind == .pri ? .white : kind == .mint ? Color(hex: "#14402c") : Color(T.ink)
        let border: Color = kind == .pri ? Color(T.acc) : kind == .mint ? Color(hex: "#4fc08e") : Color(T.line)
        let kb = T.keyboard
        label
            .font(Fonts.jua(font))
            .foregroundColor(fg)
            .padding(.horizontal, 16)
            .frame(minHeight: height)
            .background(
                RoundedRectangle(cornerRadius: kb ? 14 : 999, style: .continuous).fill(bg)
                    .shadow(color: kb ? Color(hex: "#b6aec4") : .clear, radius: 0, x: 0, y: pressed ? 1 : 4)
            )
            .overlay(RoundedRectangle(cornerRadius: kb ? 14 : 999, style: .continuous).stroke(kb ? .clear : border, lineWidth: 2))
            .scaleEffect(x: pressed && !kb ? 0.86 : 1, y: pressed && !kb ? 0.8 : 1)
            .offset(y: pressed && kb ? 3 : 0)
            .animation(pressed ? .linear(duration: 0.07) : .interpolatingSpring(stiffness: 300, damping: 9), value: pressed)
            .contentShape(Rectangle())
    }
}

struct Card<Content: View>: View {
    @EnvironmentObject var game: Game
    let content: Content
    init(@ViewBuilder _ c: () -> Content) { content = c() }
    var body: some View {
        content
            .padding(20)
            .frame(maxWidth: 520)
            .background(RoundedRectangle(cornerRadius: 28, style: .continuous).fill(Color(game.look.panel))
                .shadow(color: Color(game.look.line), radius: 0, x: 0, y: 8))
    }
}

/// dimmed overlay with a card that pops in; tapping outside closes it
struct Overlay<Content: View>: View {
    let close: () -> Void
    let content: Content
    @State private var shown = false
    init(close: @escaping () -> Void, @ViewBuilder _ c: () -> Content) { self.close = close; content = c() }
    var body: some View {
        ZStack {
            Color(red: 60 / 255, green: 20 / 255, blue: 45 / 255).opacity(0.45).ignoresSafeArea().onTapGesture { close() }
            content
                .padding(16)
                .scaleEffect(shown ? 1 : 0.5).opacity(shown ? 1 : 0)
        }
        .onAppear { withAnimation(.interpolatingSpring(stiffness: 260, damping: 14)) { shown = true } }
    }
}

/// a bead image from the exported sprites
struct BeadImage: View {
    let st: String
    let ci: Int
    var body: some View {
        if let i = GameData.shared.bead(st, ci) { Image(uiImage: i).resizable().interpolation(.high) } else { Color.clear }
    }
}

/// a picture as the game draws it (background fields + beads), rendered once and cached
enum Thumbs {
    static var cache: [String: UIImage] = [:]
    static func make(w: Int, h: Int, cells: [Int], style: String, px: CGFloat, background: Bool = true) -> UIImage {
        let key = "\(w)x\(h):\(style):\(Int(px)):\(background):\(cells.hashValue)"
        if let i = cache[key] { return i }
        let c = max(2, floor(px / CGFloat(max(w, h)) * 2) / 2)
        let size = CGSize(width: c * CGFloat(w), height: c * CGFloat(h))
        let D = GameData.shared
        let img = UIGraphicsImageRenderer(size: size).image { ctx in
            for i in 0..<cells.count where cells[i] >= 0 {
                let r = CGRect(x: CGFloat(i % w) * c, y: CGFloat(i / w) * c, width: c, height: c)
                if background { D.bgc[cells[i]].setFill(); ctx.fill(r.insetBy(dx: -0.25, dy: -0.25)) }
                if let b = D.bead(style, cells[i]) {
                    let rr = background ? c * 0.43 : c * 0.46, s = rr * 2.25
                    b.draw(in: CGRect(x: r.midX - s / 2, y: r.midY - s / 2, width: s, height: s))
                }
            }
        }
        cache[key] = img
        return img
    }
}

struct PicImage: View {
    let w: Int, h: Int, cells: [Int]
    var style: String = "gloss"
    var px: CGFloat = 220
    var background = true
    var body: some View {
        Image(uiImage: Thumbs.make(w: w, h: h, cells: cells, style: style, px: px, background: background))
            .resizable().interpolation(.high).aspectRatio(contentMode: .fit)
    }
}
