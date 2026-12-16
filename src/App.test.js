import React from 'react';
import ReactDOM from 'react-dom';
import { AuthProvider } from './auth/AuthContext';
import App from './App';

it('renders without crashing', () => {
  const div = document.createElement('div');
  ReactDOM.render(
    <AuthProvider>
      <App />
    </AuthProvider>,
    div
  );
  ReactDOM.unmountComponentAtNode(div);
});