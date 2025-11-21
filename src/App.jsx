// Главный компонент, который все связывает воедино
// Тут происходит навигация по страницам и проверка кто залогинен
import { useState, useEffect } from 'react';
import AdminPanel from './components/AdminPanel';
import Login from './components/Login';
import Register from './components/Register';
import Catalog from './components/Catalog';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import UserProfile from './components/UserProfile';
import ProductDetail from './components/ProductDetail';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [currentView, setCurrentView] = useState('catalog');
  const [selectedProductId, setSelectedProductId] = useState(null);

  // При загрузке страницы проверяем, есть ли сохраненный пользователь
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // Когда пользователь успешно вошел, сохраняем его данные
  const obrabotat_vkhod = (user) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setShowRegister(false);
    setCurrentView('catalog');
  };

  // То же самое, но для регистрации
  const obrabotat_registratsiiu = (user) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setShowRegister(false);
    setCurrentView('catalog');
  };

  const obrabotat_vykhod = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setShowRegister(false);
    setCurrentView('catalog');
    setSelectedProductId(null);
  };

  const obnovit_polzovatelya = (updatedUser) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
  };

  const obrabotat_uspekh_zakaza = (orderData) => {
    alert(`Заказ #${orderData.order_id} успешно оформлен! Сумма: ${parseFloat(orderData.total_amount).toFixed(2)} ₽`);
    setCurrentView('profile');
  };

  const otobrazit_soderzhimoe = () => {
    // Если никто не залогинен, показываем либо форму входа, либо каталог
    if (!currentUser) {
      if (currentView === 'catalog' || currentView === 'product') {
        // Каталог можно смотреть без авторизации, это нормально
        if (currentView === 'product') {
          return (
            <ProductDetail 
              productId={selectedProductId}
              currentUser={currentUser}
              onNavigateToCart={() => {
                alert('Необходимо войти в систему для доступа к корзине');
              }}
              onNavigateToCatalog={() => {
                setCurrentView('catalog');
                setSelectedProductId(null);
              }}
            />
          );
        }
        return (
          <Catalog 
            currentUser={currentUser}
            onNavigateToCart={() => {
              alert('Необходимо войти в систему для доступа к корзине');
            }}
            onProductClick={(productId) => {
              setSelectedProductId(productId);
              setCurrentView('product');
            }}
          />
        );
      }
      return showRegister ? (
        <Register 
          onRegister={obrabotat_registratsiiu} 
          onSwitchToLogin={() => setShowRegister(false)} 
        />
      ) : (
        <Login 
          onLogin={obrabotat_vkhod} 
          onSwitchToRegister={() => setShowRegister(true)} 
        />
      );
    }

    if (currentUser.role_name === 'admin') {
      return <AdminPanel currentUser={currentUser} />;
    }

    // Если пользователь залогинен, показываем ему нужную страницу
    switch (currentView) {
      case 'catalog':
        return (
          <Catalog 
            currentUser={currentUser}
            onNavigateToCart={() => setCurrentView('cart')}
            onProductClick={(productId) => {
              setSelectedProductId(productId);
              setCurrentView('product');
            }}
          />
        );
      case 'product':
        return (
          <ProductDetail 
            productId={selectedProductId}
            currentUser={currentUser}
            onNavigateToCart={() => setCurrentView('cart')}
            onNavigateToCatalog={() => {
              setCurrentView('catalog');
              setSelectedProductId(null);
            }}
          />
        );
      case 'cart':
        return (
          <Cart 
            currentUser={currentUser}
            onNavigateToCheckout={() => setCurrentView('checkout')}
          />
        );
      case 'checkout':
        return (
          <Checkout 
            currentUser={currentUser}
            onOrderSuccess={obrabotat_uspekh_zakaza}
            onCancel={() => setCurrentView('cart')}
          />
        );
      case 'profile':
        return (
          <UserProfile 
            currentUser={currentUser}
            onUserUpdate={obnovit_polzovatelya}
          />
        );
      case 'login':
        return (
          <Login 
            onLogin={obrabotat_vkhod} 
            onSwitchToRegister={() => setShowRegister(true)} 
          />
        );
      default:
        return (
          <Catalog 
            currentUser={currentUser} 
            onNavigateToCart={() => setCurrentView('cart')}
            onProductClick={(productId) => {
              setSelectedProductId(productId);
              setCurrentView('product');
            }}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <div className="aurora aurora--pink" />
      <div className="aurora aurora--green" />
      <header className="app-header">
        <div className="brand-row">
          <h1 className="brand-title">Funko Pop</h1>
          {currentUser && (
            <div className="user-chip">
              <div>
                <span className="user-chip__name">{currentUser.full_name}</span>
                <span className="user-chip__role">{currentUser.role_name}</span>
              </div>
              <button className="btn btn-outline btn-small" onClick={obrabotat_vykhod}>
                Выйти
              </button>
            </div>
          )}
        </div>

        {currentUser && currentUser.role_name === 'admin' ? null : (
        <nav className="app-nav">
            <>
              <button
                className={`pill-button ${currentView === 'catalog' ? 'is-active' : ''}`}
                onClick={() => {
                  setCurrentView('catalog');
                  setSelectedProductId(null);
                }}
              >
                Каталог
              </button>
              {currentUser && (
                <>
                  <button
                    className={`pill-button ${currentView === 'cart' ? 'is-active' : ''}`}
                    onClick={() => setCurrentView('cart')}
                  >
                    Корзина
                  </button>
                  <button
                    className={`pill-button ${currentView === 'profile' ? 'is-active' : ''}`}
                    onClick={() => setCurrentView('profile')}
                  >
                    Личный кабинет
                  </button>
                </>
              )}
              {!currentUser && (
                <button
                  className="pill-button pill-button--accent"
                  onClick={() => setCurrentView('login')}
                >
                  Войти
                </button>
              )}
            </>
          </nav>
          )}
      </header>

      <main className="content-panel">{otobrazit_soderzhimoe()}</main>
    </div>
  );
}

export default App;
