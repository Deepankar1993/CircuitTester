/**
 * Shared package - Common types and utilities for Circuit Checker
 */

export * from './types';

/**
 * Utility function to validate component IDs
 */
export function isValidComponentId(id: string): boolean {
  return id.length > 0 && /^[a-zA-Z0-9_-]+$/.test(id);
}

/**
 * Utility function to format component labels
 */
export function formatComponentLabel(type: string, index: number): string {
  const prefix = type.charAt(0).toUpperCase();
  return `${prefix}${index}`;
}

/**
 * Package version
 */
export const VERSION = '0.1.0';
