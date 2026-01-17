import { describe, it, expect } from 'vitest';
import { isValidComponentId, formatComponentLabel, VERSION } from './index';
describe('Shared Package', () => {
    describe('isValidComponentId', () => {
        it('returns true for valid IDs', () => {
            expect(isValidComponentId('component-1')).toBe(true);
            expect(isValidComponentId('comp_123')).toBe(true);
            expect(isValidComponentId('R1')).toBe(true);
        });
        it('returns false for invalid IDs', () => {
            expect(isValidComponentId('')).toBe(false);
            expect(isValidComponentId('comp@123')).toBe(false);
            expect(isValidComponentId('comp 123')).toBe(false);
        });
    });
    describe('formatComponentLabel', () => {
        it('formats component labels correctly', () => {
            expect(formatComponentLabel('resistor', 1)).toBe('R1');
            expect(formatComponentLabel('capacitor', 5)).toBe('C5');
            expect(formatComponentLabel('inductor', 10)).toBe('I10');
        });
    });
    describe('VERSION', () => {
        it('exports version string', () => {
            expect(VERSION).toBe('0.1.0');
        });
    });
    describe('Type definitions', () => {
        it('Position type is valid', () => {
            const position = { x: 10, y: 20 };
            expect(position.x).toBe(10);
            expect(position.y).toBe(20);
        });
        it('Component type is valid', () => {
            const component = {
                id: 'R1',
                type: 'resistor',
                label: 'R1',
                position: { x: 0, y: 0 },
            };
            expect(component.type).toBe('resistor');
            expect(component.id).toBe('R1');
        });
        it('Circuit type is valid', () => {
            const circuit = {
                id: 'circuit-1',
                name: 'Test Circuit',
                components: [],
                connections: [],
                createdAt: new Date(),
                updatedAt: new Date(),
            };
            expect(circuit.name).toBe('Test Circuit');
            expect(circuit.components).toEqual([]);
        });
        it('SimulationOutput type is valid', () => {
            const output = {
                circuitId: 'circuit-1',
                results: [],
                timestamp: new Date(),
                success: true,
            };
            expect(output.success).toBe(true);
            expect(output.results).toEqual([]);
        });
    });
});
//# sourceMappingURL=index.test.js.map