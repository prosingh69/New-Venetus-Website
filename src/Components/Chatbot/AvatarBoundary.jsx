import { Component } from 'react'

// Shows `fallback` if WebGL is unavailable or the 3D bundle fails to load.
class AvatarBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export default AvatarBoundary
