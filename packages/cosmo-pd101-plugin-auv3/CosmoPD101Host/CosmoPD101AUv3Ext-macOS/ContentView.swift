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
                AUViewControllerUI(viewController: viewController)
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

#Preview {
    ContentView(hostModel: AudioUnitHostModel())
}
