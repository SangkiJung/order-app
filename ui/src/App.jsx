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
  const [currentView, setCurrentView] = useState('order') // 'order' or 'admin'
  const [cart, setCart] = useState([])
  const [orders, setOrders] = useState([]) // 주문 목록
  const [inventory, setInventory] = useState([
    { menuId: 1, menuName: '아메리카노(ICE)', stock: 10 },
    { menuId: 2, menuName: '아메리카노(HOT)', stock: 10 },
    { menuId: 3, menuName: '카페라떼', stock: 10 },
    { menuId: 4, menuName: '카푸치노', stock: 5 },
    { menuId: 5, menuName: '바닐라라떼', stock: 3 },
    { menuId: 6, menuName: '카라멜마키아토', stock: 0 }
  ])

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
    
    // 주문 생성
    const newOrder = {
      orderId: Date.now(),
      orderTime: new Date(),
      items: cart.map(item => ({
        menuId: item.menuId,
        menuName: item.menuName,
        quantity: item.quantity,
        price: item.basePrice + item.optionPrice,
        selectedOptions: item.selectedOptions.map(opt => opt.name)
      })),
      totalAmount: totalAmount,
      status: 'pending' // pending -> received -> preparing -> completed
    }
    
    setOrders([newOrder, ...orders])
    alert('주문이 완료되었습니다!')
    setCart([])
  }

  // 재고 업데이트
  const updateStock = (menuId, delta) => {
    setInventory(inventory.map(item => {
      if (item.menuId === menuId) {
        const newStock = Math.max(0, item.stock + delta)
        return { ...item, stock: newStock }
      }
      return item
    }))
  }

  // 주문 상태 변경
  const updateOrderStatus = (orderId, newStatus) => {
    const order = orders.find(o => o.orderId === orderId)
    if (!order) return

    // 주문 접수 시 재고 차감
    if (newStatus === 'received' && order.status === 'pending') {
      order.items.forEach(item => {
        updateStock(item.menuId, -item.quantity)
      })
    }

    setOrders(orders.map(order => 
      order.orderId === orderId 
        ? { ...order, status: newStatus }
        : order
    ))
  }

  // 대시보드 통계 계산
  const dashboardStats = {
    totalOrders: orders.length,
    receivedOrders: orders.filter(o => o.status === 'received' || o.status === 'preparing' || o.status === 'completed').length,
    preparingOrders: orders.filter(o => o.status === 'preparing').length,
    completedOrders: orders.filter(o => o.status === 'completed').length
  }

  return (
    <div className="app">
      <Header currentView={currentView} onViewChange={setCurrentView} />
      <div className="main-content">
        {currentView === 'order' ? (
          <>
            <MenuSection menus={menuData} onAddToCart={addToCart} />
            <ShoppingCart 
              cart={cart} 
              onUpdateQuantity={updateQuantity}
              onRemove={removeFromCart}
              totalAmount={totalAmount}
              onOrder={handleOrder}
            />
          </>
        ) : (
          <AdminView
            dashboardStats={dashboardStats}
            inventory={inventory}
            onUpdateStock={updateStock}
            orders={orders}
            onUpdateOrderStatus={updateOrderStatus}
          />
        )}
      </div>
    </div>
  )
}

// 헤더 컴포넌트
function Header({ currentView, onViewChange }) {
  return (
    <header className="header">
      <div className="logo">COZY</div>
      <div className="nav-buttons">
        <button 
          className={`nav-btn ${currentView === 'order' ? 'active' : ''}`}
          onClick={() => onViewChange('order')}
        >
          주문하기
        </button>
        <button 
          className={`nav-btn ${currentView === 'admin' ? 'active' : ''}`}
          onClick={() => onViewChange('admin')}
        >
          관리자
        </button>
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

// 관리자 화면 컴포넌트
function AdminView({ dashboardStats, inventory, onUpdateStock, orders, onUpdateOrderStatus }) {
  return (
    <>
      <AdminDashboard stats={dashboardStats} />
      <InventorySection inventory={inventory} onUpdateStock={onUpdateStock} />
      <OrderSection orders={orders} onUpdateOrderStatus={onUpdateOrderStatus} />
    </>
  )
}

// 관리자 대시보드 컴포넌트
function AdminDashboard({ stats }) {
  return (
    <section className="admin-dashboard">
      <h2 className="section-title">관리자 대시보드</h2>
      <div className="dashboard-stats">
        <div className="stat-item">
          <span className="stat-label">총 주문</span>
          <span className="stat-value">{stats.totalOrders}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">주문 접수</span>
          <span className="stat-value">{stats.receivedOrders}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">제조 중</span>
          <span className="stat-value">{stats.preparingOrders}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">제조 완료</span>
          <span className="stat-value">{stats.completedOrders}</span>
        </div>
      </div>
    </section>
  )
}

// 재고 현황 컴포넌트
function InventorySection({ inventory, onUpdateStock }) {
  const getStockStatus = (stock) => {
    if (stock === 0) return { text: '품절', color: '#ef4444' }
    if (stock < 5) return { text: '주의', color: '#f59e0b' }
    return { text: '정상', color: '#10b981' }
  }

  return (
    <section className="inventory-section">
      <h2 className="section-title">재고 현황</h2>
      <div className="inventory-grid">
        {inventory.map(item => {
          const status = getStockStatus(item.stock)
          return (
            <div key={item.menuId} className="inventory-card">
              <div className="inventory-info">
                <h3 className="inventory-menu-name">{item.menuName}</h3>
                <div className="inventory-stock">
                  <span className="stock-quantity">{item.stock}개</span>
                  <span className="stock-status" style={{ color: status.color }}>
                    {status.text}
                  </span>
                </div>
              </div>
              <div className="inventory-controls">
                <button 
                  className="stock-btn decrease"
                  onClick={() => onUpdateStock(item.menuId, -1)}
                  disabled={item.stock === 0}
                >
                  -
                </button>
                <button 
                  className="stock-btn increase"
                  onClick={() => onUpdateStock(item.menuId, 1)}
                >
                  +
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// 주문 현황 컴포넌트
function OrderSection({ orders, onUpdateOrderStatus }) {
  const formatDateTime = (date) => {
    const d = new Date(date)
    const month = d.getMonth() + 1
    const day = d.getDate()
    const hours = d.getHours()
    const minutes = d.getMinutes().toString().padStart(2, '0')
    return `${month}월 ${day}일 ${hours}:${minutes}`
  }

  const getStatusButton = (order) => {
    if (order.status === 'pending') {
      return (
        <button 
          className="status-btn received"
          onClick={() => onUpdateOrderStatus(order.orderId, 'received')}
        >
          주문 접수
        </button>
      )
    } else if (order.status === 'received') {
      return (
        <button 
          className="status-btn preparing"
          onClick={() => onUpdateOrderStatus(order.orderId, 'preparing')}
        >
          제조 시작
        </button>
      )
    } else if (order.status === 'preparing') {
      return (
        <button 
          className="status-btn completed"
          onClick={() => onUpdateOrderStatus(order.orderId, 'completed')}
        >
          제조 완료
        </button>
      )
    } else {
      return <span className="status-text completed">제조 완료</span>
    }
  }

  const getStatusLabel = (status) => {
    const labels = {
      'pending': '주문 접수 전',
      'received': '주문 접수',
      'preparing': '제조 중',
      'completed': '제조 완료'
    }
    return labels[status] || status
  }

  return (
    <section className="order-section">
      <h2 className="section-title">주문 현황</h2>
      {orders.length === 0 ? (
        <p className="order-empty">주문이 없습니다.</p>
      ) : (
        <div className="order-list">
          {orders.map(order => (
            <div key={order.orderId} className="order-item">
              <div className="order-header">
                <span className="order-time">{formatDateTime(order.orderTime)}</span>
                <span className={`order-status-badge ${order.status}`}>
                  {getStatusLabel(order.status)}
                </span>
              </div>
              <div className="order-items">
                {order.items.map((item, index) => (
                  <div key={index} className="order-item-detail">
                    <span className="order-item-name">
                      {item.menuName}
                      {item.selectedOptions.length > 0 && 
                        ` (${item.selectedOptions.join(', ')})`
                      } x {item.quantity}
                    </span>
                    <span className="order-item-price">
                      {(item.price * item.quantity).toLocaleString()}원
                    </span>
                  </div>
                ))}
              </div>
              <div className="order-footer">
                <span className="order-total">총 {order.totalAmount.toLocaleString()}원</span>
                {getStatusButton(order)}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default App
