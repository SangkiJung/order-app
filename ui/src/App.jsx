import { useState } from 'react'
import './App.css'

// 임시 메뉴 데이터
const menuData = [
  {
    id: 1,
    name: '아메리카노(ICE)',
    price: 4000,
    description: '시원한 아이스 아메리카노',
    imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop',
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 }
    ]
  },
  {
    id: 2,
    name: '아메리카노(HOT)',
    price: 4000,
    description: '따뜻한 핫 아메리카노',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&h=300&fit=crop',
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 }
    ]
  },
  {
    id: 3,
    name: '카페라떼',
    price: 5000,
    description: '부드러운 카페라떼',
    imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop',
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 }
    ]
  },
  {
    id: 4,
    name: '카푸치노',
    price: 5000,
    description: '진한 에스프레소와 우유 거품',
    imageUrl: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&h=300&fit=crop',
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 }
    ]
  },
  {
    id: 5,
    name: '바닐라라떼',
    price: 5500,
    description: '달콤한 바닐라 시럽이 들어간 라떼',
    imageUrl: 'https://images.unsplash.com/photo-1570968914860-6b1c6e0e4b0a?w=400&h=300&fit=crop',
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 }
    ]
  },
  {
    id: 6,
    name: '카라멜마키아토',
    price: 5500,
    description: '카라멜 시럽과 에스프레소의 조화',
    imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=300&fit=crop',
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 }
    ]
  }
]

function App() {
  const [cart, setCart] = useState([])

  // 장바구니에 아이템 추가
  const addToCart = (menu, selectedOptions) => {
    const optionNames = selectedOptions.map(opt => opt.name).sort().join(', ')
    const cartItemKey = `${menu.id}-${optionNames}`
    
    const existingItem = cart.find(item => item.key === cartItemKey)
    
    if (existingItem) {
      // 이미 장바구니에 있으면 수량 증가
      setCart(cart.map(item => 
        item.key === cartItemKey 
          ? { ...item, quantity: item.quantity + 1, totalPrice: (item.basePrice + item.optionPrice) * (item.quantity + 1) }
          : item
      ))
    } else {
      // 새로 추가
      const optionPrice = selectedOptions.reduce((sum, opt) => sum + opt.price, 0)
      const newItem = {
        key: cartItemKey,
        menuId: menu.id,
        menuName: menu.name,
        basePrice: menu.price,
        selectedOptions: selectedOptions,
        optionPrice: optionPrice,
        quantity: 1,
        totalPrice: menu.price + optionPrice
      }
      setCart([...cart, newItem])
    }
  }

  // 장바구니 아이템 수량 변경
  const updateQuantity = (key, delta) => {
    setCart(cart.map(item => {
      if (item.key === key) {
        const newQuantity = Math.max(1, item.quantity + delta)
        return {
          ...item,
          quantity: newQuantity,
          totalPrice: (item.basePrice + item.optionPrice) * newQuantity
        }
      }
      return item
    }))
  }

  // 장바구니 아이템 삭제
  const removeFromCart = (key) => {
    setCart(cart.filter(item => item.key !== key))
  }

  // 총 금액 계산
  const totalAmount = cart.reduce((sum, item) => sum + item.totalPrice, 0)

  // 주문하기
  const handleOrder = () => {
    if (cart.length === 0) return
    
    alert('주문이 완료되었습니다!')
    setCart([])
  }

  return (
    <div className="app">
      <Header />
      <div className="main-content">
        <MenuSection menus={menuData} onAddToCart={addToCart} />
        <ShoppingCart 
          cart={cart} 
          onUpdateQuantity={updateQuantity}
          onRemove={removeFromCart}
          totalAmount={totalAmount}
          onOrder={handleOrder}
        />
      </div>
    </div>
  )
}

// 헤더 컴포넌트
function Header() {
  return (
    <header className="header">
      <div className="logo">COZY</div>
      <div className="nav-buttons">
        <button className="nav-btn active">주문하기</button>
        <button className="nav-btn">관리자</button>
      </div>
    </header>
  )
}

// 메뉴 섹션 컴포넌트
function MenuSection({ menus, onAddToCart }) {
  return (
    <section className="menu-section">
      <div className="menu-grid">
        {menus.map(menu => (
          <MenuCard key={menu.id} menu={menu} onAddToCart={onAddToCart} />
        ))}
      </div>
    </section>
  )
}

// 메뉴 카드 컴포넌트
function MenuCard({ menu, onAddToCart }) {
  const [selectedOptions, setSelectedOptions] = useState([])

  const handleOptionChange = (option, checked) => {
    if (checked) {
      setSelectedOptions([...selectedOptions, option])
    } else {
      setSelectedOptions(selectedOptions.filter(opt => opt.name !== option.name))
    }
  }

  const handleAddToCart = () => {
    onAddToCart(menu, selectedOptions)
    setSelectedOptions([]) // 옵션 초기화
  }

  return (
    <div className="menu-card">
      <div className="menu-image">
        {menu.imageUrl ? (
          <img src={menu.imageUrl} alt={menu.name} className="menu-img" />
        ) : (
          <div className="image-placeholder">이미지</div>
        )}
      </div>
      <div className="menu-info">
        <h3 className="menu-name">{menu.name}</h3>
        <p className="menu-price">{menu.price.toLocaleString()}원</p>
        <p className="menu-description">{menu.description}</p>
        <div className="menu-options">
          {menu.options.map((option, index) => (
            <label key={index} className="option-checkbox">
              <input
                type="checkbox"
                checked={selectedOptions.some(opt => opt.name === option.name)}
                onChange={(e) => handleOptionChange(option, e.target.checked)}
              />
              <span>
                {option.name} {option.price > 0 && `(+${option.price.toLocaleString()}원)`}
              </span>
            </label>
          ))}
        </div>
        <button className="add-to-cart-btn" onClick={handleAddToCart}>
          담기
        </button>
      </div>
    </div>
  )
}

// 장바구니 컴포넌트
function ShoppingCart({ cart, onUpdateQuantity, onRemove, totalAmount, onOrder }) {
  return (
    <section className="shopping-cart">
      <h2 className="cart-title">장바구니</h2>
      {cart.length === 0 ? (
        <p className="cart-empty">장바구니가 비어있습니다.</p>
      ) : (
        <div className="cart-container">
          <div className="cart-left">
            <div className="cart-items">
              {cart.map(item => (
                <div key={item.key} className="cart-item">
                  <div className="cart-item-info">
                    <span className="cart-item-name">
                      {item.menuName}
                      {item.selectedOptions.length > 0 && 
                        ` (${item.selectedOptions.map(opt => opt.name).join(', ')})`
                      } X {item.quantity}
                    </span>
                  </div>
                  <div className="cart-item-right">
                    <span className="cart-item-price">{item.totalPrice.toLocaleString()}원</span>
                    <div className="cart-item-controls">
                      <button 
                        className="quantity-btn" 
                        onClick={() => onUpdateQuantity(item.key, -1)}
                      >
                        -
                      </button>
                      <span className="quantity">{item.quantity}</span>
                      <button 
                        className="quantity-btn" 
                        onClick={() => onUpdateQuantity(item.key, 1)}
                      >
                        +
                      </button>
                      <button 
                        className="remove-btn" 
                        onClick={() => onRemove(item.key)}
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="cart-right">
            <div className="cart-total">
              <span>총 금액</span>
              <span className="total-amount">{totalAmount.toLocaleString()}원</span>
            </div>
            <button className="order-btn" onClick={onOrder}>
              주문하기
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default App
