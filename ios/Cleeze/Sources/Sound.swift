import AVFoundation

/// Plays the sound effects rendered from the web game's own Web Audio code (Game/sounds/*.wav).
/// Each sound has a few recorded variations (the game wobbles pitch/loudness a little every time) and one is picked at random.
/// Sounds are scheduled on the audio clock, so a run of beads plays one 뾱 per bead exactly like the web game.
final class Sound {
    static let shared = Sound()

    private let engine = AVAudioEngine()
    private var nodes: [AVAudioPlayerNode] = []
    private var next = 0
    private var buffers: [String: [AVAudioPCMBuffer]] = [:]
    private var format: AVAudioFormat?
    private var started = false

    var muted = false
    var vs: Float = 1     // sound effects volume (menu 기타 tab)
    var vb: Float = 1     // button / magic volume

    private init() {
        try? AVAudioSession.sharedInstance().setCategory(.ambient, options: [.mixWithOthers])
        loadAll()
        let fmt = format ?? AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 1)!
        for _ in 0..<32 {
            let n = AVAudioPlayerNode()
            engine.attach(n)
            engine.connect(n, to: engine.mainMixerNode, format: fmt)
            nodes.append(n)
        }
        NotificationCenter.default.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] _ in self?.started = false }
        NotificationCenter.default.addObserver(forName: .AVAudioEngineConfigurationChange, object: engine, queue: .main) { [weak self] _ in self?.started = false }
    }

    private func loadAll() {
        guard let dir = GameData.gameURL("sounds"),
              let files = try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil) else { return }
        for f in files where f.pathExtension == "wav" {
            guard let file = try? AVAudioFile(forReading: f),
                  let buf = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: AVAudioFrameCount(file.length)) else { continue }
            do { try file.read(into: buf) } catch { continue }
            if format == nil { format = file.processingFormat }
            // name_0.wav, name_1.wav ... -> variations of "name"
            var base = f.deletingPathExtension().lastPathComponent
            if let r = base.range(of: "_[0-9]+$", options: .regularExpression) { base.removeSubrange(r) }
            buffers[base, default: []].append(buf)
        }
    }

    func start() {
        if started && engine.isRunning { return }
        try? AVAudioSession.sharedInstance().setActive(true)
        engine.mainMixerNode.outputVolume = 1
        do { try engine.start(); started = true } catch { started = false }
    }

    func has(_ name: String) -> Bool { buffers[name] != nil }

    /// play a sound `delay` seconds from now. gain is applied on top of the effects / button volume.
    func play(_ name: String, delay: Double = 0, button: Bool = false, gain: Float = 1) {
        if muted { return }
        guard let list = buffers[name], let buf = list.randomElement() else { return }
        start()
        guard engine.isRunning else { return }
        let n = nodes[next]; next = (next + 1) % nodes.count
        n.stop()
        n.volume = gain * (button ? vb : vs)
        n.scheduleBuffer(buf, at: nil, options: [], completionHandler: nil)
        if delay > 0.001 {
            let t = AVAudioTime(hostTime: mach_absolute_time() + AVAudioTime.hostTime(forSeconds: delay))
            n.play(at: t)
        } else {
            n.play()
        }
    }

    // MARK: game sounds (names follow tools/export-assets.cjs)
    /// in game: one put sound per bead (low = going to the shelf)
    func put(_ key: String, delay: Double, low: Bool = false) {
        let nm = low && has("p_\(key)_low") ? "p_\(key)_low" : "p_\(key)"
        play(has(nm) ? nm : "p_ppyok", delay: delay)
    }
    func done(_ key: String, delay: Double = 0) { play(has("d_\(key)") ? "d_\(key)" : "d_chime", delay: delay) }
    func lift(_ key: String, n: Int) {
        if key == "off" { return }
        let b = n <= 1 ? 1 : n <= 3 ? 3 : n <= 5 ? 5 : 8
        play(has("l_\(key)_\(b)") ? "l_\(key)_\(b)" : "l_soft_\(b)")
    }
    // previews in the menu / picker / capsule: the per-sound loudness trim applies (same as the web game)
    func previewPut(_ key: String, delay: Double = 0) { play(has("t_p_\(key)") ? "t_p_\(key)" : "t_p_ppyok", delay: delay) }
    func previewDone(_ key: String, delay: Double = 0) { play(has("t_d_\(key)") ? "t_d_\(key)" : "t_d_chime", delay: delay) }
    func previewLift(_ key: String, n: Int = 4, delay: Double = 0) {
        if key == "off" { return }
        let b = n <= 1 ? 1 : n <= 3 ? 3 : n <= 5 ? 5 : 8
        play(has("t_l_\(key)_\(b)") ? "t_l_\(key)_\(b)" : "t_l_soft_\(b)", delay: delay)
    }
    func ui(keyboard: Bool) { play(keyboard ? "ui_kbd" : "ui", button: true) }
    func magic() { play("magic", button: true) }
    func win() { play("win") }
    func wrong() { play("wrong") }
    func drop() { play("drop") }
    func gs(_ k: String, delay: Double = 0) { play("gs_" + k, delay: delay) }
}
