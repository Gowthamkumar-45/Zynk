import React from "react";

/**
 * Error boundary for 3D scenes. If WebGL is unavailable or a Three.js error
 * occurs, we render an optional fallback instead of crashing the whole app.
 */
export default class Safe3D extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    // Keep it quiet in production; useful in dev.
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.warn("3D scene disabled (WebGL unavailable):", error?.message);
    }
  }

  render() {
    if (this.state.failed) return this.props.fallback || null;
    return this.props.children;
  }
}
