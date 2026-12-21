"use client";

import { Component, type ReactNode } from "react";

type GalleryBoundaryProps = { children: ReactNode };

/** If the 3D scene throws (no WebGL, lost context, failed chunk), show nothing and keep the quiz working. */
export class GalleryBoundary extends Component<GalleryBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
