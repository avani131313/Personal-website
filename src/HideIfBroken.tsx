import { Component, ReactNode } from 'react';

/* If 3D can't run on this computer, it is left out and the words and links still work. */
export default class HideIfBroken extends Component<{ children: ReactNode }, { isBroken: boolean }> {
  state = { isBroken: false };
  static getDerivedStateFromError() { return { isBroken: true }; }
  render() { return this.state.isBroken ? null : this.props.children; }
}
