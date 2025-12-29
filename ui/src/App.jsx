import { useState, useEffect } from 'react'
import './App.css'

const API_BASE_URL = 'http://localhost:3000/api'

function App() {
  const [currentView, setCurrentView] = useState('order') // 'order' or 'admin'
  const [cart, setCart] = useState([])
  const [menus, setMenus] = useState([])
  const [orders, setOrders] = useState([])
  const [inventory, setInventory] = useState([])
  const [dashboardStats, setDashboardStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    preparingOrders: 0,
    completedOrders: 0
  })
  const [loading, setLoading] = useState(true)

  // 메뉴 목록 로드
  const loadMenus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/menus`)
      if (!response.ok) throw new Error('메뉴 조회 실패')
      const data = await response.json()
      setMenus(data.menus)
    } catch (error) {
      console.error('메뉴 로드 오류:', error)
      alert('메뉴를 불러오는데 실패했습니다.')
    }
  }

  // 주문 목록 로드
  const loadOrders = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/orders`)
      if (!response.ok) throw new Error('주문 목록 조회 실패')
      const data = await response.json()
      // API 응답 형식을 프론트엔드 형식으로 변환
      const formattedOrders = data.orders.map(order => ({
        orderId: order.id,
        orderTime: order.orderTime,
        items: order.items,
        totalAmount: order.totalAmount,
        status: order.status
      }))
      setOrders(formattedOrders)
    } catch (error) {
      console.error('주문 목록 로드 오류:', error)
    }
  }

  // 재고 현황 로드
  const loadInventory = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/inventory`)
      if (!response.ok) throw new Error('재고 현황 조회 실패')
      const data = await response.json()
      setInventory(data.inventory)
    } catch (error) {
      console.error('재고 현황 로드 오류:', error)
    }
  }

  // 대시보드 통계 로드
  const loadDashboardStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/dashboard`)
      if (!response.ok) throw new Error('대시보드 통계 조회 실패')
      const data = await response.json()
      setDashboardStats(data)
    } catch (error) {
      console.error('대시보드 통계 로드 오류:', error)
    }
  }

  // 초기 데이터 로드
  useEffect(() => {
    const initData = async () => {
      setLoading(true)
      await Promise.all([
        loadMenus(),
        loadOrders(),
        loadInventory(),
        loadDashboardStats()
      ])
      setLoading(false)
    }
    initData()

    // 관리자 화면일 때 주기적으로 데이터 갱신
    const interval = setInterval(() => {
      if (currentView === 'admin') {
        loadOrders()
        loadInventory()
        loadDashboardStats()
      }
    }, 3000) // 3초마다 갱신

    return () => clearInterval(interval)
  }, [currentView])

  // 장바구니에 아이템 추가
  const addToCart = (menu, selectedOptions) => {
    const optionNames = selectedOptions.map(opt => opt.name).sort().join(', ')
    const cartItemKey = `${menu.id}-${optionNames}`
    
    const existingItem = cart.find(item => item.key === cartItemKey)
    const inventoryItem = inventory.find(inv => inv.menuId === menu.id)
    const availableStock = inventoryItem ? inventoryItem.stock : 0
    
    // 장바구니에 이미 담긴 같은 메뉴의 총 수량 계산 (옵션 상관없이)
    const totalCartQuantity = cart
      .filter(item => item.menuId === menu.id)
      .reduce((sum, item) => sum + item.quantity, 0)
    
    if (existingItem) {
      // 이미 장바구니에 있으면 수량 증가
      const newQuantity = existingItem.quantity + 1
      
      // 재고 확인 (장바구니에 담긴 총 수량 고려)
      if (totalCartQuantity + 1 > availableStock) {
        alert(`${menu.name}의 재고가 부족합니다.\n재고: ${availableStock}개\n장바구니: ${totalCartQuantity}개\n요청 수량: ${newQuantity}개`)
        return
      }
      
      setCart(cart.map(item => 
        item.key === cartItemKey 
          ? { ...item, quantity: newQuantity, totalPrice: (item.basePrice + item.optionPrice) * newQuantity }
          : item
      ))
    } else {
      // 새로 추가
      // 재고 확인 (장바구니에 담긴 총 수량 고려)
      if (totalCartQuantity + 1 > availableStock) {
        alert(`${menu.name}의 재고가 부족합니다.\n재고: ${availableStock}개\n장바구니: ${totalCartQuantity}개`)
        return
      }
      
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
    setCart(prevCart => {
      const targetItem = prevCart.find(item => item.key === key)
      if (!targetItem) return prevCart
      
      const newQuantity = Math.max(1, targetItem.quantity + delta)
      
      // 수량 증가 시 재고 확인 (장바구니에 담긴 총 수량 고려)
      if (delta > 0) {
        const inventoryItem = inventory.find(inv => inv.menuId === targetItem.menuId)
        const availableStock = inventoryItem ? inventoryItem.stock : 0
        
        // 장바구니에 이미 담긴 같은 메뉴의 총 수량 계산 (현재 아이템 제외)
        const otherCartQuantity = prevCart
          .filter(item => item.menuId === targetItem.menuId && item.key !== key)
          .reduce((sum, item) => sum + item.quantity, 0)
        
        const totalRequestedQuantity = otherCartQuantity + newQuantity
        
        if (totalRequestedQuantity > availableStock) {
          alert(`${targetItem.menuName}의 재고가 부족합니다.\n재고: ${availableStock}개\n장바구니(기타): ${otherCartQuantity}개\n요청 수량: ${newQuantity}개`)
          return prevCart // 수량 변경하지 않음
        }
      }
      
      return prevCart.map(item => {
        if (item.key === key) {
          return {
            ...item,
            quantity: newQuantity,
            totalPrice: (item.basePrice + item.optionPrice) * newQuantity
          }
        }
        return item
      })
    })
  }

  // 장바구니 아이템 삭제
  const removeFromCart = (key) => {
    setCart(cart.filter(item => item.key !== key))
  }

  // 총 금액 계산
  const totalAmount = cart.reduce((sum, item) => sum + item.totalPrice, 0)

  // 주문하기
  const handleOrder = async () => {
    if (cart.length === 0) return
    
    try {
      // 옵션 ID 매핑 (옵션 이름으로 ID 찾기)
      const items = cart.map(item => {
        const menu = menus.find(m => m.id === item.menuId)
        const optionIds = item.selectedOptions.map(optName => {
          const option = menu?.options.find(opt => opt.name === optName.name)
          return option?.id
        }).filter(id => id !== undefined)
        
        return {
          menuId: item.menuId,
          quantity: item.quantity,
          optionIds
        }
      })

      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          items,
          totalAmount
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || '주문 생성 실패')
      }

      const data = await response.json()
      alert('주문이 완료되었습니다!')
      setCart([])
      
      // 주문 목록 새로고침
      await loadOrders()
      await loadDashboardStats()
    } catch (error) {
      console.error('주문 생성 오류:', error)
      alert(`주문 생성 실패: ${error.message}`)
    }
  }

  // 재고 업데이트
  const updateStock = async (menuId, delta) => {
    try {
      const inventoryItem = inventory.find(inv => inv.menuId === menuId)
      if (!inventoryItem) return
      
      const newStock = Math.max(0, inventoryItem.stock + delta)
      
      const response = await fetch(`${API_BASE_URL}/admin/inventory/${menuId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ stock: newStock })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || '재고 수정 실패')
      }

      // 재고 현황 새로고침
      await loadInventory()
    } catch (error) {
      console.error('재고 수정 오류:', error)
      alert(`재고 수정 실패: ${error.message}`)
    }
  }

  // 주문 상태 변경
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || '주문 상태 변경 실패')
      }

      const data = await response.json()
      
      // 알림
      if (newStatus === 'preparing') {
        alert('주문이 접수되었습니다.')
      } else if (newStatus === 'completed') {
        alert('제조가 완료되었습니다.')
      }

      // 데이터 새로고침
      await loadOrders()
      await loadInventory()
      await loadDashboardStats()
    } catch (error) {
      console.error('주문 상태 변경 오류:', error)
      alert(`주문 상태 변경 실패: ${error.message}`)
    }
  }

  if (loading) {
    return (
      <div className="app">
        <div style={{ textAlign: 'center', padding: '50px' }}>로딩 중...</div>
      </div>
    )
  }

  return (
    <div className="app">
      <Header currentView={currentView} onViewChange={setCurrentView} />
      <div className="main-content">
        {currentView === 'order' ? (
          <>
            <MenuSection menus={menus} onAddToCart={addToCart} inventory={inventory} />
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
function MenuSection({ menus, onAddToCart, inventory }) {
  return (
    <section className="menu-section">
      <div className="menu-grid">
        {menus.map(menu => {
          const inventoryItem = inventory.find(inv => inv.menuId === menu.id)
          const stock = inventoryItem ? inventoryItem.stock : 0
          return (
            <MenuCard 
              key={menu.id} 
              menu={menu} 
              onAddToCart={onAddToCart} 
              stock={stock}
            />
          )
        })}
      </div>
    </section>
  )
}

// 메뉴 카드 컴포넌트
function MenuCard({ menu, onAddToCart, stock }) {
  const [selectedOptions, setSelectedOptions] = useState([])
  const isOutOfStock = stock === 0

  const handleOptionChange = (option, checked) => {
    if (checked) {
      setSelectedOptions([...selectedOptions, { name: option.name, price: option.price, id: option.id }])
    } else {
      setSelectedOptions(selectedOptions.filter(opt => opt.id !== option.id))
    }
  }

  const handleAddToCart = () => {
    if (isOutOfStock) return
    onAddToCart(menu, selectedOptions)
    setSelectedOptions([]) // 옵션 초기화
  }

  return (
    <div className={`menu-card ${isOutOfStock ? 'out-of-stock' : ''}`}>
      <div className="menu-image">
        {menu.imageUrl ? (
          <img src={menu.imageUrl} alt={menu.name} className="menu-img" />
        ) : (
          <div className="image-placeholder">이미지</div>
        )}
        {isOutOfStock && <div className="stock-overlay">품절</div>}
      </div>
      <div className="menu-info">
        <h3 className="menu-name">{menu.name}</h3>
        <p className="menu-price">{menu.price.toLocaleString()}원</p>
        {isOutOfStock && <p className="stock-warning">재고 없음</p>}
        <p className="menu-description">{menu.description}</p>
        <div className="menu-options">
          {menu.options.map((option, index) => (
            <label key={index} className="option-checkbox">
              <input
                type="checkbox"
                checked={selectedOptions.some(opt => opt.name === option.name)}
                onChange={(e) => handleOptionChange(option, e.target.checked)}
                disabled={isOutOfStock}
              />
              <span>
                {option.name} {option.price > 0 && `(+${option.price.toLocaleString()}원)`}
              </span>
            </label>
          ))}
        </div>
        <button 
          className={`add-to-cart-btn ${isOutOfStock ? 'disabled' : ''}`} 
          onClick={handleAddToCart}
          disabled={isOutOfStock}
        >
          {isOutOfStock ? '품절' : '담기'}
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
          <span className="stat-label">주문 대기</span>
          <span className="stat-value">{stats.pendingOrders}</span>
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
          className="status-btn preparing"
          onClick={() => onUpdateOrderStatus(order.orderId, 'preparing')}
        >
          주문 접수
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
