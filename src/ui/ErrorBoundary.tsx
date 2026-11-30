import { Component, type ReactNode } from 'react';
import { clearState } from '../engine/persist';

interface State {
  failed: boolean;
}

/** Last line of defence: never leave a couple on a blank screen. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  restart = () => {
    clearState();
    this.setState({ failed: false });
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="stage center" style={{ justifyContent: 'center' }}>
        <h2>Algo falló</h2>
        <p className="muted">Perdón por la interrupción. Pueden empezar de nuevo; tomará solo un momento.</p>
        <button className="btn" onClick={this.restart}>Empezar de nuevo</button>
      </div>
    );
  }
}
