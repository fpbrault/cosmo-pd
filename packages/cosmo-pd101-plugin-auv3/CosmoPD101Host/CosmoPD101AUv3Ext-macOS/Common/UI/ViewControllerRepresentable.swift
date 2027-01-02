//
//  ViewControllerRepresentable.swift
//  CosmoPD101AUv3Ext-macOS
//
//  Created by Felix Perron-Brault on 2026-05-06.
//

import SwiftUI

enum DebugHostedHostMode {
	static var isEnabled: Bool {
		#if DEBUG
		let env = ProcessInfo.processInfo.environment["COSMO_SIMULATE_HOSTED_AUV3"]
		if env == "1" || env?.lowercased() == "true" {
			return true
		}
		return ProcessInfo.processInfo.arguments.contains("--simulate-hosted-auv3")
		#else
		return false
		#endif
	}
}

func configureHostedAuv3ViewController(_ viewController: NSObject) {
	let fitModeSelector = NSSelectorFromString("setCosmoAuv3FitMode:")
	if viewController.responds(to: fitModeSelector) {
		viewController.setValue("fit-width", forKey: "cosmoAuv3FitMode")
	}

	let runtimeModeSelector = NSSelectorFromString("setCosmoAuv3RuntimeMode:")
	if viewController.responds(to: runtimeModeSelector) {
		viewController.setValue("auv3-hosted", forKey: "cosmoAuv3RuntimeMode")
	}

	let appSettingsSelector = NSSelectorFromString("setCosmoAuv3SupportsStandaloneAppSettings:")
	if viewController.responds(to: appSettingsSelector) {
		viewController.setValue(false, forKey: "cosmoAuv3SupportsStandaloneAppSettings")
	}
}

func configureStandaloneAuv3ViewController(_ viewController: NSObject) {
	if DebugHostedHostMode.isEnabled {
		configureHostedAuv3ViewController(viewController)
		return
	}

	let fitModeSelector = NSSelectorFromString("setCosmoAuv3FitMode:")
	if viewController.responds(to: fitModeSelector) {
		viewController.setValue("fit-bounds", forKey: "cosmoAuv3FitMode")
	}

	let runtimeModeSelector = NSSelectorFromString("setCosmoAuv3RuntimeMode:")
	if viewController.responds(to: runtimeModeSelector) {
		viewController.setValue("standalone", forKey: "cosmoAuv3RuntimeMode")
	}

	let appSettingsSelector = NSSelectorFromString("setCosmoAuv3SupportsStandaloneAppSettings:")
	if viewController.responds(to: appSettingsSelector) {
		viewController.setValue(true, forKey: "cosmoAuv3SupportsStandaloneAppSettings")
	}
}

#if os(iOS) || os(visionOS)

final class FullScreenAUContainerViewController: UIViewController {
    private let auViewController: UIViewController

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    init(auViewController: UIViewController) {
        self.auViewController = auViewController
        super.init(nibName: nil, bundle: nil)
		configureStandaloneAuv3ViewController(auViewController)
    }

    required init?(coder: NSCoder) {
        nil
    }

	override func viewDidLoad() {
		super.viewDidLoad()
		view.backgroundColor = .clear
		view.insetsLayoutMarginsFromSafeArea = false

		configureStandaloneAuv3ViewController(auViewController)

		addChild(auViewController)
        auViewController.view.frame = view.bounds
        auViewController.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(auViewController.view)
        auViewController.didMove(toParent: self)
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        auViewController.view.frame = view.bounds
        auViewController.view.setNeedsLayout()
        auViewController.view.layoutIfNeeded()
    }
}

struct AUViewControllerUI: UIViewControllerRepresentable {
    var auViewController: UIViewController?

    init(viewController: UIViewController?) {
        self.auViewController = viewController
    }
    
    func makeUIViewController(context: Context) -> UIViewController {
        guard let auViewController = self.auViewController else {
            let viewController = UIViewController()
            viewController.view.backgroundColor = .clear
            return viewController
        }
        return FullScreenAUContainerViewController(auViewController: auViewController)
    }
    
    func updateUIViewController(_ uiViewController: UIViewController, context: Context) {
        // No op
    }
}
#elseif os(macOS)
final class FullScreenAUMacContainerViewController: NSViewController {
    private let auViewController: NSViewController?

    init(auViewController: NSViewController?) {
        self.auViewController = auViewController
        super.init(nibName: nil, bundle: nil)
		if let auViewController {
			configureStandaloneAuv3ViewController(auViewController)
		}
    }

    required init?(coder: NSCoder) {
        nil
    }

    override func loadView() {
        view = NSView()
        view.wantsLayer = true
        view.layer?.backgroundColor = NSColor.clear.cgColor
    }

	override func viewDidLoad() {
		super.viewDidLoad()

		guard let auViewController else { return }
		configureStandaloneAuv3ViewController(auViewController)

		addChild(auViewController)
        let childView = auViewController.view
        childView.frame = view.bounds
        childView.autoresizingMask = [.width, .height]
        view.addSubview(childView)
    }

    override func viewDidLayout() {
        super.viewDidLayout()
        guard let auViewController else { return }
        auViewController.view.frame = view.bounds
        auViewController.view.needsLayout = true
        auViewController.view.layoutSubtreeIfNeeded()
    }
}

struct AUViewControllerUI: NSViewControllerRepresentable {
    var auViewController: NSViewController?

    init(viewController: NSViewController?) {
        self.auViewController = viewController
    }

    func makeNSViewController(context: Context) -> NSViewController {
        FullScreenAUMacContainerViewController(auViewController: self.auViewController)
    }

    func updateNSViewController(_ nsViewController: NSViewController, context: Context) {
        // No op
    }
}
#endif
