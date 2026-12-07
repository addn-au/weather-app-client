import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Automatically unmount and clean up the DOM after each test
afterEach(() => {
  cleanup();
});