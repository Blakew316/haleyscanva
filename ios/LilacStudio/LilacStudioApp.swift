import SwiftUI

@main
struct LilacStudioApp: App {
    var body: some Scene {
        WindowGroup {
            EditorView()
                .ignoresSafeArea()
        }
    }
}

/// Hosts the editor, which fills the whole screen.
struct EditorView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> WebViewController { WebViewController() }
    func updateUIViewController(_ controller: WebViewController, context: Context) {}
}
