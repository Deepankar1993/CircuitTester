/**
 * Shared types for Circuit Checker application
 */
/**
 * Component types supported by the circuit simulator
 */
export type ComponentType = 'resistor' | 'capacitor' | 'inductor' | 'voltage_source' | 'current_source' | 'wire';
/**
 * Base interface for all circuit components
 */
export interface Component {
    id: string;
    type: ComponentType;
    label: string;
    position: Position;
}
/**
 * Position in 2D space for component placement
 */
export interface Position {
    x: number;
    y: number;
}
/**
 * Connection between two components
 */
export interface Connection {
    id: string;
    from: string;
    to: string;
    fromPort: string;
    toPort: string;
}
/**
 * Complete circuit definition
 */
export interface Circuit {
    id: string;
    name: string;
    components: Component[];
    connections: Connection[];
    createdAt: Date;
    updatedAt: Date;
}
/**
 * Simulation result for a component
 */
export interface SimulationResult {
    componentId: string;
    voltage: number;
    current: number;
    power: number;
}
/**
 * Complete simulation output
 */
export interface SimulationOutput {
    circuitId: string;
    results: SimulationResult[];
    timestamp: Date;
    success: boolean;
    errors?: string[];
}
/**
 * API response wrapper
 */
export interface ApiResponse<T> {
    data?: T;
    error?: string;
    message?: string;
}
//# sourceMappingURL=types.d.ts.map