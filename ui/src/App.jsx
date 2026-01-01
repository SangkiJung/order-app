import { useState, useEffect } from 'react'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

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
  const loadMenus = async (showAlert = true) => {
    try {
      const response = await fetch(`${API_BASE_URL}/menus`)
      if (!response.ok) {
        throw new Error(`메뉴 조회 실패: ${response.status}`)
      }
      const data = await response.json()
      
      if (!data.menus || !Array.isArray(data.menus)) {
        if (process.env.NODE_ENV === 'development') {
          console.warn('메뉴 데이터 형식이 올바르지 않습니다:', data)
        }
        setMenus([])
        return
      }
      
      if (process.env.NODE_ENV === 'development') {
        console.log(`메뉴 목록 로드 완료: ${data.menus.length}개 메뉴`)
      }
      setMenus(data.menus)
    } catch (error) {
      console.error('메뉴 로드 오류:', error)
      // 오류 발생 시 빈 배열로 설정하여 UI 오류 방지
      setMenus([])
      // 알림 표시 여부를 파라미터로 제어
      if (showAlert && currentView !== 'admin') {
        alert('메뉴를 불러오는데 실패했습니다.')
      }
    }
  }

  // 주문 목록 로드
  const loadOrders = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/orders`)
      if (!response.ok) {
        throw new Error(`주문 목록 조회 실패: ${response.status}`)
      }
      const data = await response.json()
      
      if (!data.orders || !Array.isArray(data.orders)) {
        console.warn('주문 데이터 형식이 올바르지 않습니다:', data)
        setOrders([])
        return
      }
      
      // API 응답 형식을 프론트엔드 형식으로 변환
      const formattedOrders = data.orders.map(order => ({
        orderId: order.id,
        orderTime: order.orderTime || order.ordertime,
        items: (order.items || []).map(item => ({
          menuId: item.menuId || item.menuid,
          menuName: item.menuName || item.menuname || '메뉴 정보 없음',
          quantity: item.quantity || 1,
          unitPrice: item.unitPrice || item.unitprice || item.price || 0,
          selectedOptions: Array.isArray(item.selectedOptions) 
            ? item.selectedOptions 
            : (item.selectedOptions ? [item.selectedOptions] : [])
        })),
        totalAmount: order.totalAmount || order.totalamount || 0,
        status: order.status || 'pending'
      }))
      
      if (process.env.NODE_ENV === 'development') {
        console.log(`주문 목록 로드 완료: ${formattedOrders.length}개 주문`)
      }
      setOrders(formattedOrders)
    } catch (error) {
      console.error('주문 목록 로드 오류:', error)
      // 오류 발생 시 빈 배열로 설정하여 UI 오류 방지
      setOrders([])
    }
  }

  // 재고 현황 로드
  const loadInventory = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/inventory`)
      if (!response.ok) {
        throw new Error(`재고 현황 조회 실패: ${response.status}`)
      }
      const data = await response.json()
      
      if (!data.inventory || !Array.isArray(data.inventory)) {
        console.warn('재고 데이터 형식이 올바르지 않습니다:', data)
        setInventory([])
        return
      }
      
      if (process.env.NODE_ENV === 'development') {
        console.log(`재고 현황 로드 완료: ${data.inventory.length}개 항목`)
      }
      setInventory(data.inventory)
    } catch (error) {
      console.error('재고 현황 로드 오류:', error)
      // 오류 발생 시 빈 배열로 설정하여 UI 오류 방지
      setInventory([])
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

    // 관리자 화면일 때 주기적으로 데이터 갱신 (메뉴 정보도 함께 갱신하여 동기화)
    const interval = setInterval(() => {
      if (currentView === 'admin') {
        loadOrders()
        loadInventory()
        loadMenus(false) // 주기적 갱신 시에는 알림 표시 안 함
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
    // 메뉴 API의 stock을 우선 사용하고, 없으면 재고 API에서 조회
    const menuId = typeof menu.id === 'number' ? menu.id : Number(menu.id)
    const inventoryItem = inventory.find(inv => {
      const invMenuId = typeof inv.menuId === 'number' ? inv.menuId : Number(inv.menuId)
      return invMenuId === menuId
    })
    const availableStock = menu.stock !== undefined ? menu.stock : (inventoryItem ? inventoryItem.stock : 0)
    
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
        // 메뉴 정보에서 stock 조회 (메뉴 API의 stock 우선 사용)
        const menu = menus.find(m => {
          const mId = typeof m.id === 'number' ? m.id : Number(m.id)
          const tId = typeof targetItem.menuId === 'number' ? targetItem.menuId : Number(targetItem.menuId)
          return mId === tId
        })
        
        // 메뉴 API의 stock을 우선 사용하고, 없으면 재고 API에서 조회
        const menuId = typeof targetItem.menuId === 'number' ? targetItem.menuId : Number(targetItem.menuId)
        const inventoryItem = inventory.find(inv => {
          const invMenuId = typeof inv.menuId === 'number' ? inv.menuId : Number(inv.menuId)
          return invMenuId === menuId
        })
        const availableStock = menu?.stock !== undefined ? menu.stock : (inventoryItem ? inventoryItem.stock : 0)
        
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
      
      // 주문 목록 및 메뉴 정보 새로고침 (재고 동기화)
      await Promise.all([
        loadOrders(),
        loadMenus(),
        loadInventory(),
        loadDashboardStats()
      ])
    } catch (error) {
      console.error('주문 생성 오류:', error)
      alert(`주문 생성 실패: ${error.message}`)
    }
  }

  // 재고 업데이트
  const updateStock = async (menuId, delta) => {
    try {
      // 재고 정보 찾기 (inventory 배열에서)
      const inventoryItem = inventory.find(inv => {
        const invMenuId = typeof inv.menuId === 'number' ? inv.menuId : Number(inv.menuId)
        const targetMenuId = typeof menuId === 'number' ? menuId : Number(menuId)
        return !isNaN(invMenuId) && !isNaN(targetMenuId) && invMenuId === targetMenuId
      })
      
      // 재고 정보가 없으면 메뉴 API에서 찾기
      let currentStock = 0
      if (inventoryItem) {
        currentStock = inventoryItem.stock || 0
      } else {
        const menu = menus.find(m => {
          const mId = typeof m.id === 'number' ? m.id : Number(m.id)
          const targetMenuId = typeof menuId === 'number' ? menuId : Number(menuId)
          return !isNaN(mId) && !isNaN(targetMenuId) && mId === targetMenuId
        })
        
        if (!menu) {
          throw new Error('메뉴를 찾을 수 없습니다.')
        }
        
        currentStock = menu.stock !== undefined ? menu.stock : 0
      }
      
      const newStock = Math.max(0, currentStock + delta)
      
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

      // 재고 현황 및 메뉴 정보 새로고침 (데이터베이스 동기화)
      await Promise.all([
        loadInventory(),
        loadMenus()
      ])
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
        let errorMessage = '주문 상태 변경 실패'
        let errorDetails = null
        try {
          const error = await response.json()
          errorMessage = error.error || errorMessage
          errorDetails = error.details || null
          console.error('서버 오류 응답:', error)
        } catch (e) {
          // JSON 파싱 실패 시 기본 메시지 사용
          errorMessage = `서버 오류 (${response.status})`
          console.error('JSON 파싱 실패:', e)
        }
        
        // 개발 환경에서는 상세 정보도 표시
        if (errorDetails && process.env.NODE_ENV === 'development') {
          console.error('오류 상세 정보:', errorDetails)
        }
        
        throw new Error(errorMessage)
      }

      const data = await response.json()
      
      // 알림
      if (newStatus === 'preparing') {
        alert('주문이 접수되었습니다.')
      } else if (newStatus === 'completed') {
        alert('제조가 완료되었습니다.')
      }

      // 데이터 새로고침 (메뉴 정보도 함께 갱신하여 재고 동기화)
      // 순차적으로 로드하여 동기화 보장
      try {
        await loadOrders()
        await loadInventory()
        await loadMenus()
        await loadDashboardStats()
        if (process.env.NODE_ENV === 'development') {
          console.log('주문 상태 변경 후 데이터 동기화 완료')
        }
      } catch (syncError) {
        console.error('데이터 동기화 오류:', syncError)
        // 동기화 실패해도 주문 상태 변경은 성공했으므로 계속 진행
      }
    } catch (error) {
      console.error('주문 상태 변경 오류:', error)
      const errorMessage = error.message || '알 수 없는 오류가 발생했습니다.'
      alert(`주문 상태 변경 실패: ${errorMessage}`)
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
            menus={menus}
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
  // 재고 정보를 메뉴 ID로 매핑하여 빠른 조회를 위한 Map 생성
  const inventoryMap = new Map()
  inventory.forEach(inv => {
    // 숫자 타입으로 변환하여 저장
    const menuId = typeof inv.menuId === 'number' ? inv.menuId : Number(inv.menuId)
    inventoryMap.set(menuId, inv.stock)
  })

  return (
    <section className="menu-section">
      <div className="menu-grid">
        {menus.map(menu => {
          // 메뉴 API의 stock을 우선 사용하고, 없으면 재고 API에서 조회
          // 메뉴 ID를 숫자로 변환하여 일치 확인
          const menuId = typeof menu.id === 'number' ? menu.id : Number(menu.id)
          const stock = menu.stock !== undefined ? menu.stock : (inventoryMap.get(menuId) ?? 0)
          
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
function AdminView({ dashboardStats, inventory, onUpdateStock, orders, onUpdateOrderStatus, menus }) {
  return (
    <>
      <AdminDashboard stats={dashboardStats} />
      <InventorySection inventory={inventory} onUpdateStock={onUpdateStock} menus={menus} />
      <OrderSection orders={orders} onUpdateOrderStatus={onUpdateOrderStatus} menus={menus} />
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
function InventorySection({ inventory, onUpdateStock, menus }) {
  const getStockStatus = (stock) => {
    if (stock === 0) return { text: '품절', color: '#ef4444' }
    if (stock < 5) return { text: '주의', color: '#f59e0b' }
    return { text: '정상', color: '#10b981' }
  }

  // 재고 수량 변경 핸들러 (확인 팝업 포함)
  const handleStockChange = async (menuId, delta, menuName, currentStock) => {
    const newStock = currentStock + delta
    const action = delta > 0 ? '증가' : '감소'
    const changeAmount = Math.abs(delta)
    
    const confirmMessage = `${menuName}의 재고를 ${changeAmount}개 ${action}하시겠습니까?\n현재 재고: ${currentStock}개\n변경 후 재고: ${newStock}개`
    
    if (window.confirm(confirmMessage)) {
      await onUpdateStock(menuId, delta)
    }
  }

  // 재고 정보를 메뉴 ID로 매핑 (빠른 조회를 위해)
  const inventoryMap = new Map()
  if (inventory && Array.isArray(inventory)) {
    inventory.forEach(inv => {
      if (inv && inv.menuId !== undefined) {
        const menuId = typeof inv.menuId === 'number' ? inv.menuId : Number(inv.menuId)
        if (!isNaN(menuId)) {
          inventoryMap.set(menuId, inv)
          inventoryMap.set(String(menuId), inv)
        }
      }
    })
  }

  // 메뉴 API의 순서를 기준으로 재고 정보와 결합 (주문하기 화면과 동일한 순서 보장)
  const inventoryWithMenu = (menus && Array.isArray(menus) ? menus : []).map(menu => {
    if (!menu || menu.id === undefined) return null
    
    const menuId = typeof menu.id === 'number' ? menu.id : Number(menu.id)
    if (isNaN(menuId)) return null
    
    // 재고 정보 찾기
    let inv = inventoryMap.get(menuId)
    if (!inv) {
      inv = inventoryMap.get(String(menuId))
    }
    if (!inv && inventory && Array.isArray(inventory)) {
      inv = inventory.find(i => {
        const iMenuId = typeof i.menuId === 'number' ? i.menuId : Number(i.menuId)
        return !isNaN(iMenuId) && iMenuId === menuId
      })
    }
    
    // 재고 정보가 있으면 재고 API의 stock 사용, 없으면 메뉴 API의 stock 사용
    const stock = inv ? inv.stock : (menu.stock !== undefined ? menu.stock : 0)
    const menuName = menu.name || (inv ? inv.menuName : '메뉴 정보 없음')
    
    return {
      menuId: menuId,
      menu: menu,
      stock: stock,
      menuName: menuName
    }
  }).filter(item => item !== null)
  
  // 재고 API에는 있지만 메뉴 API에는 없는 항목 추가 (혹시 모를 경우)
  if (inventory && Array.isArray(inventory)) {
    inventory.forEach(inv => {
      if (!inv || inv.menuId === undefined) return
      const menuId = typeof inv.menuId === 'number' ? inv.menuId : Number(inv.menuId)
      if (isNaN(menuId)) return
      
      // 이미 포함되어 있는지 확인
      const exists = inventoryWithMenu.some(item => item.menuId === menuId)
      if (!exists) {
        inventoryWithMenu.push({
          menuId: menuId,
          menu: null,
          stock: inv.stock,
          menuName: inv.menuName || '메뉴 정보 없음'
        })
      }
    })
  }

  return (
    <section className="inventory-section">
      <h2 className="section-title">재고 현황</h2>
      <div className="inventory-grid">
        {inventoryWithMenu.map(item => {
          const status = getStockStatus(item.stock)
          const menu = item.menu
          
          return (
            <div key={item.menuId} className="inventory-card">
              <div className="inventory-info">
                <h3 className="inventory-menu-name">
                  {menu ? menu.name : item.menuName}
                </h3>
                {menu ? (
                  <>
                    {menu.description && (
                      <p className="inventory-menu-description">{menu.description}</p>
                    )}
                    {menu.price !== undefined && (
                      <p className="inventory-menu-price">{menu.price.toLocaleString()}원</p>
                    )}
                  </>
                ) : (
                  <p className="inventory-menu-description" style={{ color: '#999', fontStyle: 'italic' }}>
                    메뉴 상세 정보를 불러올 수 없습니다
                  </p>
                )}
                <div className="inventory-stock">
                  <span className="stock-quantity">재고: {item.stock}개</span>
                  <span className="stock-status" style={{ color: status.color }}>
                    {status.text}
                  </span>
                </div>
              </div>
              <div className="inventory-controls">
                <button 
                  className="stock-btn decrease"
                  onClick={() => handleStockChange(item.menuId, -1, menu ? menu.name : item.menuName, item.stock)}
                  disabled={item.stock === 0}
                >
                  -
                </button>
                <button 
                  className="stock-btn increase"
                  onClick={() => handleStockChange(item.menuId, 1, menu ? menu.name : item.menuName, item.stock)}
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
function OrderSection({ orders, onUpdateOrderStatus, menus }) {
  // 메뉴 정보를 메뉴 ID로 매핑 (메뉴 정보 동기화를 위해)
  const menuMap = new Map()
  if (menus && Array.isArray(menus)) {
    menus.forEach(menu => {
      if (menu && menu.id !== undefined) {
        const menuId = typeof menu.id === 'number' ? menu.id : Number(menu.id)
        if (!isNaN(menuId)) {
          menuMap.set(menuId, menu)
          menuMap.set(String(menuId), menu)
        }
      }
    })
  }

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
                {order.items.map((item, index) => {
                  // 메뉴 ID로 메뉴 정보 찾기 (동기화를 위해)
                  const menuId = item.menuId ? (typeof item.menuId === 'number' ? item.menuId : Number(item.menuId)) : null
                  const menu = menuId && !isNaN(menuId) ? (menuMap.get(menuId) || menuMap.get(String(menuId))) : null
                  
                  // 메뉴 정보가 있으면 메뉴 API의 정보를 우선 사용, 없으면 주문 데이터 사용
                  const menuName = menu ? menu.name : (item.menuName || '메뉴 정보 없음')
                  
                  // unitPrice가 있으면 사용하고, 없으면 메뉴 가격 사용, 그래도 없으면 0으로 처리 (NaN 방지)
                  const unitPrice = item.unitPrice || item.unitprice || item.price || (menu ? menu.price : 0) || 0
                  const itemTotal = unitPrice * (item.quantity || 1)
                  const selectedOptions = item.selectedOptions || []
                  
                  return (
                    <div key={index} className="order-item-detail">
                      <span className="order-item-name">
                        {menuName}
                        {selectedOptions.length > 0 && 
                          ` (${Array.isArray(selectedOptions) ? selectedOptions.join(', ') : selectedOptions})`
                        } x {item.quantity || 1}
                      </span>
                      <span className="order-item-price">
                        {itemTotal.toLocaleString()}원
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="order-footer">
                <span className="order-total">총 {(order.totalAmount || 0).toLocaleString()}원</span>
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
