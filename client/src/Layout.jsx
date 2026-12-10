import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { apiClient } from './api/client';

function Layout({ user, setUser }) {
    const navigate = useNavigate();
    const [errorMessage, setErrorMessage] = useState('');

    // ログアウト処理
    const handleLogout = async () => {
        try {
            setErrorMessage(''); // エラー表示をクリア
            await apiClient('/auth/logout', { method: 'POST' });
            if (setUser) {
                setUser(null);
            }
            navigate('/login');
        } catch (error) {
            if (error.status === 401 || error.code === 'UNAUTHORIZED') {
                if (setUser) setUser(null);
                navigate('/login');
                return;
            }
            // 設計書で指定されているエラーメッセージをそのまま画面上部に表示する
            setErrorMessage('エラーが発生しました。時間をおいて再度お試しください');
        }
    };

    // 管理者権限の判定
    const isAdmin = user?.role === 'admin';

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* 共通ヘッダー */}
            <header
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 24px',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                }}
            >
                {/* 左側：システム名 & ナビゲーションメニュー */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <Link
                        to="/items"
                        style={{
                            color: '#ffffff',
                            textDecoration: 'none',
                            fontSize: '1.1rem',
                            fontWeight: 'bold',
                        }}
                    >
                        備品貸出管理システム
                    </Link>

                    {/* ログインしている場合のみメニューを表示 */}
                    {user && (
                        <nav style={{ display: 'flex', gap: '16px' }}>
                            <Link to="/items" style={{ color: '#e2e8f0', textDecoration: 'none' }}>
                                備品一覧
                            </Link>
                            <Link to="/mypage" style={{ color: '#e2e8f0', textDecoration: 'none' }}>
                                マイページ
                            </Link>

                            {/* 管理者限定メニュー */}
                            {isAdmin && (
                                <>
                                    <Link to="/items/new" style={{ color: '#fbbf24', textDecoration: 'none' }}>
                                        備品登録
                                    </Link>
                                    <Link to="/overdue" style={{ color: '#fbbf24', textDecoration: 'none' }}>
                                        延滞一覧
                                    </Link>
                                </>
                            )}
                        </nav>
                    )}
                </div>

                {/* 右側：ログイン中の社員名 & ログアウトボタン */}
                {user && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <span style={{ fontSize: '0.9rem' }}>
                            {user.name} さん {isAdmin ? '（管理者）' : ''}
                        </span>
                        <button
                            type="button"
                            onClick={handleLogout}
                            style={{
                                padding: '6px 12px',
                                backgroundColor: '#ef4444',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                            }}
                        >
                            ログアウト
                        </button>
                    </div>
                )}
            </header>

            {/* errorMessageがある時だけ画面上部に赤字で表示する */}
            {errorMessage && (
                <div
                    style={{
                        backgroundColor: '#fee2e2',
                        color: '#991b1b',
                        padding: '12px 24px',
                        textAlign: 'center',
                        fontSize: '0.95rem',
                        borderBottom: '1px solid #f87171',
                    }}
                >
                    {errorMessage}
                </div>
            )}

            {/* 各ページのコンテンツがここに描画される */}
            <main style={{ flex: 1, padding: '24px', maxWidth: '1000px', width: '100%', margin: '0 auto' }}>
                <Outlet />
            </main>
        </div>
    );
}

export default Layout;