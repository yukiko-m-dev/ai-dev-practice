import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './Layout';

function StubPage({ title }) {
  return (
    <section>
      <h2>{title}</h2>
      <p>未実装</p>
    </section>
  );
}

export default function App() {
  //const [user, setUser] = useState({ name: 'テスト社員', role: 'user' });
  const [user, setUser] = useState({ name: 'テスト管理者', role: 'admin' });
  //const [user, setUser] = useState(null);
  //useState(null) の初期値を { name: 'テスト社員', role: 'user' } や
  //  { name: 'テスト管理者', role: 'admin' } に書き換えることで Layout.jsx の表示をすぐ確認できます

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/items" replace />} />
        <Route
          path="/login"
          element={<StubPage title="ログイン（/login）" />}
        />
        <Route element={<Layout user={user} setUser={setUser} />}>
          <Route
            path="/items"
            element={<StubPage title="備品一覧（/items）" />}
          />
          <Route
            path="/items/new"
            element={<StubPage title="備品登録（/items/new）" />}
          />
          <Route
            path="/items/:id"
            element={<StubPage title="備品詳細（/items/:id）" />}
          />
          <Route
            path="/items/:id/edit"
            element={<StubPage title="備品編集（/items/:id/edit）" />}
          />
          <Route
            path="/overdue"
            element={<StubPage title="延滞一覧（/overdue）" />}
          />
          <Route
            path="/mypage"
            element={<StubPage title="マイページ（/mypage）" />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}