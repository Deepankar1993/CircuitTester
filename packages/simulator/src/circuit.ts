/**
 * Circuit simulation engine
 */

import type { Circuit, SimulationOutput, SimulationResult } from '@circuit-checker/shared';

/**
 * Circuit Simulator class
 * Handles validation and simulation of electrical circuits
 */
export class CircuitSimulator {
  /**
   * Validates a circuit for simulation
   * @param circuit - The circuit to validate
   * @returns Array of validation errors (empty if valid)
   */
  validateCircuit(circuit: Circuit): string[] {
    const errors: string[] = [];

    if (!circuit.id || circuit.id.trim() === '') {
      errors.push('Circuit must have a valid ID');
    }

    if (!circuit.name || circuit.name.trim() === '') {
      errors.push('Circuit must have a name');
    }

    if (circuit.components.length === 0) {
      errors.push('Circuit must contain at least one component');
    }

    // Validate component IDs are unique
    const componentIds = new Set<string>();
    for (const component of circuit.components) {
      if (componentIds.has(component.id)) {
        errors.push(`Duplicate component ID: ${component.id}`);
      }
      componentIds.add(component.id);
    }

    // Validate connections reference valid components
    for (const connection of circuit.connections) {
      if (!componentIds.has(connection.from)) {
        errors.push(`Connection references invalid component: ${connection.from}`);
      }
      if (!componentIds.has(connection.to)) {
        errors.push(`Connection references invalid component: ${connection.to}`);
      }
    }

    return errors;
  }

  /**
   * Simulates a circuit and returns results
   * @param circuit - The circuit to simulate
   * @returns Simulation output with results or errors
   */
  simulate(circuit: Circuit): SimulationOutput {
    const errors = this.validateCircuit(circuit);

    if (errors.length > 0) {
      return {
        circuitId: circuit.id,
        results: [],
        timestamp: new Date(),
        success: false,
        errors,
      };
    }

    // Basic simulation - calculate results for each component
    const results: SimulationResult[] = circuit.components.map((component): SimulationResult => {
      // Placeholder simulation logic
      // In a real implementation, this would solve circuit equations
      return {
        componentId: component.id,
        voltage: 0,
        current: 0,
        power: 0,
      };
    });

    return {
      circuitId: circuit.id,
      results,
      timestamp: new Date(),
      success: true,
    };
  }

  /**
   * Checks if a circuit is valid for simulation
   * @param circuit - The circuit to check
   * @returns True if circuit is valid
   */
  isValidCircuit(circuit: Circuit): boolean {
    return this.validateCircuit(circuit).length === 0;
  }
}
