'use client';

import React from 'react';

export default function Background(): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 bg-canvas"
    />
  );
}
