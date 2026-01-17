import { describe, it, expect, beforeEach } from 'vitest';
import { CircuitSimulator, VERSION } from './index';
import type { Circuit } from '@circuit-checker/shared';

describe('Simulator Package', () => {
  let simulator: CircuitSimulator;

  beforeEach(() => {
    simulator = new CircuitSimulator();
  });

  describe('VERSION', () => {
    it('exports version string', () => {
      expect(VERSION).toBe('0.1.0');
    });
  });

  describe('CircuitSimulator', () => {
    describe('validateCircuit', () => {
      it('validates a valid circuit', () => {
        const circuit: Circuit = {
          id: 'circuit-1',
          name: 'Test Circuit',
          components: [
            {
              id: 'R1',
              type: 'resistor',
              label: 'R1',
              position: { x: 0, y: 0 },
            },
          ],
          connections: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const errors = simulator.validateCircuit(circuit);
        expect(errors).toEqual([]);
      });

      it('detects missing circuit ID', () => {
        const circuit: Circuit = {
          id: '',
          name: 'Test Circuit',
          components: [
            {
              id: 'R1',
              type: 'resistor',
              label: 'R1',
              position: { x: 0, y: 0 },
            },
          ],
          connections: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const errors = simulator.validateCircuit(circuit);
        expect(errors).toContain('Circuit must have a valid ID');
      });

      it('detects missing circuit name', () => {
        const circuit: Circuit = {
          id: 'circuit-1',
          name: '',
          components: [
            {
              id: 'R1',
              type: 'resistor',
              label: 'R1',
              position: { x: 0, y: 0 },
            },
          ],
          connections: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const errors = simulator.validateCircuit(circuit);
        expect(errors).toContain('Circuit must have a name');
      });

      it('detects empty components', () => {
        const circuit: Circuit = {
          id: 'circuit-1',
          name: 'Test Circuit',
          components: [],
          connections: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const errors = simulator.validateCircuit(circuit);
        expect(errors).toContain('Circuit must contain at least one component');
      });

      it('detects duplicate component IDs', () => {
        const circuit: Circuit = {
          id: 'circuit-1',
          name: 'Test Circuit',
          components: [
            {
              id: 'R1',
              type: 'resistor',
              label: 'R1',
              position: { x: 0, y: 0 },
            },
            {
              id: 'R1',
              type: 'resistor',
              label: 'R1',
              position: { x: 10, y: 10 },
            },
          ],
          connections: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const errors = simulator.validateCircuit(circuit);
        expect(errors).toContain('Duplicate component ID: R1');
      });

      it('detects invalid connection references', () => {
        const circuit: Circuit = {
          id: 'circuit-1',
          name: 'Test Circuit',
          components: [
            {
              id: 'R1',
              type: 'resistor',
              label: 'R1',
              position: { x: 0, y: 0 },
            },
          ],
          connections: [
            {
              id: 'conn-1',
              from: 'R1',
              to: 'R2', // R2 doesn't exist
              fromPort: 'out',
              toPort: 'in',
            },
          ],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const errors = simulator.validateCircuit(circuit);
        expect(errors).toContain('Connection references invalid component: R2');
      });
    });

    describe('isValidCircuit', () => {
      it('returns true for valid circuit', () => {
        const circuit: Circuit = {
          id: 'circuit-1',
          name: 'Test Circuit',
          components: [
            {
              id: 'R1',
              type: 'resistor',
              label: 'R1',
              position: { x: 0, y: 0 },
            },
          ],
          connections: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        expect(simulator.isValidCircuit(circuit)).toBe(true);
      });

      it('returns false for invalid circuit', () => {
        const circuit: Circuit = {
          id: '',
          name: 'Test Circuit',
          components: [],
          connections: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        expect(simulator.isValidCircuit(circuit)).toBe(false);
      });
    });

    describe('simulate', () => {
      it('simulates a valid circuit', () => {
        const circuit: Circuit = {
          id: 'circuit-1',
          name: 'Test Circuit',
          components: [
            {
              id: 'R1',
              type: 'resistor',
              label: 'R1',
              position: { x: 0, y: 0 },
            },
            {
              id: 'R2',
              type: 'resistor',
              label: 'R2',
              position: { x: 10, y: 0 },
            },
          ],
          connections: [
            {
              id: 'conn-1',
              from: 'R1',
              to: 'R2',
              fromPort: 'out',
              toPort: 'in',
            },
          ],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const output = simulator.simulate(circuit);

        expect(output.success).toBe(true);
        expect(output.circuitId).toBe('circuit-1');
        expect(output.results).toHaveLength(2);
        expect(output.results[0]?.componentId).toBe('R1');
        expect(output.results[1]?.componentId).toBe('R2');
        expect(output.errors).toBeUndefined();
      });

      it('returns errors for invalid circuit', () => {
        const circuit: Circuit = {
          id: '',
          name: 'Test Circuit',
          components: [],
          connections: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const output = simulator.simulate(circuit);

        expect(output.success).toBe(false);
        expect(output.results).toEqual([]);
        expect(output.errors).toBeDefined();
        expect(output.errors!.length).toBeGreaterThan(0);
      });

      it('includes timestamp in output', () => {
        const circuit: Circuit = {
          id: 'circuit-1',
          name: 'Test Circuit',
          components: [
            {
              id: 'R1',
              type: 'resistor',
              label: 'R1',
              position: { x: 0, y: 0 },
            },
          ],
          connections: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const before = new Date();
        const output = simulator.simulate(circuit);
        const after = new Date();

        expect(output.timestamp.getTime()).toBeGreaterThanOrEqual(before.getTime());
        expect(output.timestamp.getTime()).toBeLessThanOrEqual(after.getTime());
      });
    });
  });
});
