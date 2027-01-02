//
//  ContentView.swift
//  CosmoPD101AUv3Ext-macOS
//
//  Created by Felix Perron-Brault on 2026-05-06.
//

import AudioToolbox
import SwiftUI

struct ContentView: View {
    @ObservedObject var hostModel: AudioUnitHostModel
    
    var body: some View {
        Group {
            if let viewController = hostModel.viewModel.viewController {
                #if DEBUG && os(iOS)
                if DebugHostedHostMode.isEnabled {
                    DebugHostedDawDrawerView(viewController: viewController)
                } else {
                    AUViewControllerUI(viewController: viewController)
                }
                #else
                AUViewControllerUI(viewController: viewController)
                #endif
            } else if !hostModel.viewModel.message.isEmpty,
                      hostModel.viewModel.message != "No Audio Unit loaded.." {
                VStack(spacing: 12) {
                    Text("Cosmo PD-101")
                        .font(.headline)
                    Text(hostModel.viewModel.message)
                        .font(.footnote)
                        .multilineTextAlignment(.center)
                        .foregroundStyle(.secondary)
                }
                .padding(24)
            } else {
                Color.clear
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.clear)
        .overlay(alignment: .top) {
            if hostModel.needsUserAudioResume {
                Button {
                    hostModel.resumeAudioAfterSystemEvent()
                } label: {
                    HStack(spacing: 8) {
                        Image(systemName: "speaker.wave.2.fill")
                        Text(hostModel.audioResumeReason ?? "Tap to Resume Audio")
                            .font(.footnote.weight(.semibold))
                    }
                    .padding(.horizontal, 14)
                    .padding(.vertical, 8)
                    .background(.ultraThinMaterial, in: Capsule())
                }
                .buttonStyle(.plain)
                .padding(.top, 12)
            }
        }
        #if os(iOS)
        .ignoresSafeArea()
        .statusBarHidden(true)
        #endif
    }
}

#if DEBUG && os(iOS)
private enum DebugDawPreset: String, CaseIterable, Identifiable {
    case logicShort = "Short"
    case logicMedium = "Med"
    case logicFull = "Full"
    case aumFloat = "AUM"
    case portrait = "Tall"

    var id: String { rawValue }
}

private struct DebugHostedDawDrawerView: View {
    let viewController: UIViewController

    @State private var showBrowserSidebar = true
    @State private var activePreset: DebugDawPreset? = .logicShort
    @State private var customHeight: CGFloat? = nil
    @State private var customWidth: CGFloat? = nil
    @State private var dragStartHeight: CGFloat? = nil

    private let topChromeHeight: CGFloat = 44
    private let bottomChromeHeight: CGFloat = 54
    private let dividerHeight: CGFloat = 28

    private func resolvedPaneSize(in container: CGSize) -> CGSize {
        let sidebarWidth: CGFloat = showBrowserSidebar ? min(max(container.width * 0.24, 220), 320) : 0
        let maxPaneWidth = max(container.width - sidebarWidth, 320)
        let maxPaneHeight = max(container.height - topChromeHeight - bottomChromeHeight - dividerHeight, 220)

        let targetHeight: CGFloat
        let targetWidth: CGFloat

        if let customHeight {
            targetHeight = customHeight
            targetWidth = customWidth ?? maxPaneWidth
        } else {
            switch activePreset ?? .logicShort {
            case .logicShort:
                targetWidth = maxPaneWidth
                targetHeight = min(max(container.height * 0.37, 240), maxPaneHeight)
            case .logicMedium:
                targetWidth = maxPaneWidth
                targetHeight = min(max(container.height * 0.53, 340), maxPaneHeight)
            case .logicFull:
                targetWidth = maxPaneWidth
                targetHeight = maxPaneHeight
            case .aumFloat:
                targetWidth = min(680, maxPaneWidth)
                targetHeight = min(520, maxPaneHeight)
            case .portrait:
                targetWidth = min(520, maxPaneWidth)
                targetHeight = min(760, maxPaneHeight)
            }
        }

        return CGSize(
            width: min(max(targetWidth, 320), maxPaneWidth),
            height: min(max(targetHeight, 200), maxPaneHeight)
        )
    }

    var body: some View {
        GeometryReader { geo in
            let paneSize = resolvedPaneSize(in: geo.size)
            let sidebarWidth: CGFloat = showBrowserSidebar ? min(max(geo.size.width * 0.24, 220), 320) : 0
            let maxPaneHeight = max(geo.size.height - topChromeHeight - bottomChromeHeight - dividerHeight, 220)

            VStack(spacing: 0) {
                // Simulated DAW transport & preset selector bar
                HStack(spacing: 8) {
                    Text("HOSTED AUv3 SIM")
                        .font(.caption.monospaced().bold())
                        .foregroundStyle(.yellow)

                    Button {
                        showBrowserSidebar.toggle()
                        customWidth = nil
                    } label: {
                        Text(showBrowserSidebar ? "Sidebar: On" : "Sidebar: Off")
                            .font(.caption2.monospaced())
                            .padding(.horizontal, 8)
                            .padding(.vertical, 4)
                            .background(showBrowserSidebar ? Color.blue.opacity(0.35) : Color.white.opacity(0.1), in: RoundedRectangle(cornerRadius: 6))
                    }
                    .buttonStyle(.plain)

                    ForEach(DebugDawPreset.allCases) { preset in
                        Button {
                            activePreset = preset
                            customHeight = nil
                            customWidth = nil
                        } label: {
                            Text(preset.rawValue)
                                .font(.caption2.monospaced())
                                .padding(.horizontal, 8)
                                .padding(.vertical, 4)
                                .background(
                                    (activePreset == preset && customHeight == nil)
                                        ? Color.blue.opacity(0.45)
                                        : Color.white.opacity(0.1),
                                    in: RoundedRectangle(cornerRadius: 6)
                                )
                        }
                        .buttonStyle(.plain)
                    }

                    Spacer()

                    Text("\(Int(paneSize.width.rounded()))×\(Int(paneSize.height.rounded())) pt")
                        .font(.caption.monospaced())
                        .foregroundStyle(.mint)
                }
                .foregroundStyle(.white)
                .padding(.horizontal, 12)
                .frame(height: topChromeHeight)
                .background(Color(white: 0.10))

                HStack(spacing: 0) {
                    if showBrowserSidebar {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("Plug-in Presets (Mock)")
                                .font(.caption.bold())
                                .foregroundStyle(.white.opacity(0.7))
                            Text("Simulates Logic Pro's left browser sidebar reducing plugin pane width.")
                                .font(.caption2)
                                .foregroundStyle(.white.opacity(0.45))
                            Spacer()
                        }
                        .padding(12)
                        .frame(width: sidebarWidth)
                        .frame(maxHeight: .infinity, alignment: .topLeading)
                        .background(Color(white: 0.08))
                    }

                    VStack(spacing: 0) {
                        // Mock tracks area above the drawer
                        ZStack {
                            Color(white: 0.13)
                            Text("Tracks Area — drag handle below to resize AUv3 pane")
                                .font(.caption2.monospaced())
                                .foregroundStyle(.white.opacity(0.35))
                        }
                        .frame(maxWidth: .infinity, maxHeight: .infinity)

                        // Draggable Logic Pro-style plugin drawer divider
                        HStack {
                            Text("Cosmo PD-101 AUv3")
                                .font(.caption2.monospaced())
                                .foregroundStyle(.white.opacity(0.7))
                            Spacer()
                            Capsule()
                                .fill(Color.white.opacity(0.45))
                                .frame(width: 56, height: 5)
                            Spacer()
                            Text("\(Int(paneSize.width.rounded()))×\(Int(paneSize.height.rounded()))")
                                .font(.caption2.monospaced())
                                .foregroundStyle(.white.opacity(0.5))
                        }
                        .padding(.horizontal, 12)
                        .frame(width: paneSize.width, height: dividerHeight)
                        .background(Color(white: 0.16))
                        .contentShape(Rectangle())
                        .gesture(
                            DragGesture(coordinateSpace: .global)
                                .onChanged { value in
                                    if dragStartHeight == nil {
                                        dragStartHeight = paneSize.height
                                    }
                                    let base = dragStartHeight ?? paneSize.height
                                    let next = min(max(base - value.translation.height, 200), maxPaneHeight)
                                    activePreset = nil
                                    customHeight = next
                                }
                                .onEnded { _ in
                                    dragStartHeight = nil
                                }
                        )

                        AUViewControllerUI(viewController: viewController)
                            .frame(width: paneSize.width, height: paneSize.height)
                            .clipped()
                            .background(Color.black)

                        // Mock bottom DAW track/play bar
                        HStack {
                            Text("Track · Cosmo PD-101 AUv3")
                                .font(.caption2.monospaced())
                                .foregroundStyle(.white.opacity(0.6))
                            Spacer()
                        }
                        .padding(.horizontal, 12)
                        .frame(maxWidth: .infinity)
                        .frame(height: bottomChromeHeight)
                        .background(Color(white: 0.10))
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                }
            }
            .background(Color.black)
        }
    }
}
#endif

#Preview {
    ContentView(hostModel: AudioUnitHostModel())
}
