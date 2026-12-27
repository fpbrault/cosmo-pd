import AudioToolbox
import Foundation

struct CosmoParameterSpec: Sendable {
	let id: AUParameterAddress
	let key: String
	let name: String
	let min: AUValue
	let max: AUValue
	let defaultValue: AUValue
	let unit: AudioUnitParameterUnit
	let flags: AudioUnitParameterOptions
}

func makeCosmoParameterTree() -> AUParameterTree {
	let parameters = cosmoParameterSpecs.map { spec in
		AUParameterTree.createParameter(
			withIdentifier: spec.key,
			name: spec.name,
			address: spec.id,
			min: spec.min,
			max: spec.max,
			unit: spec.unit,
			unitName: nil,
			flags: spec.flags,
			valueStrings: nil,
			dependentParameters: nil
		)
	}
	for (parameter, spec) in zip(parameters, cosmoParameterSpecs) {
		parameter.value = spec.defaultValue
	}
	return AUParameterTree.createTree(withChildren: parameters)
}

enum CosmoPD101AUv3Ext_macOSExtensionParameterSpecs {
	static func createAUParameterTree() -> AUParameterTree {
		makeCosmoParameterTree()
	}
}
