import { useEffect, useState } from 'react'
import './App.css'

const defaultSymbols = ['EURUSD', 'GBPUSD', 'XAUUSD', 'USDJPY']
const timeframes = ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1']

function getDefaultApiUrl() {
  const isLocalPage = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  return isLocalPage ? 'http://127.0.0.1:8000' : ''
}

function formatCurrency(value, currency = 'USD') {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value)
}

function formatPrice(value, digits = 5) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
  return value.toFixed(digits)
}

function formatTime(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'medium' }).format(new Date(value))
}

function formatShortTime(value, timeframe) {
  if (!value) return ''
  const date = new Date(value)
  if (timeframe === 'D1') {
    return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' }).format(date)
  }
  return new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(date)
}

function formatSignedPercent(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

function getBridgeBaseUrl(value) {
  let url
  try {
    url = new URL(value.trim())
  } catch {
    throw new Error('Địa chỉ cầu nối không hợp lệ.')
  }

  const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && isLoopback)) {
    throw new Error('Cầu nối từ xa phải dùng HTTPS; HTTP chỉ được phép trên localhost.')
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error('Địa chỉ cầu nối không được chứa thông tin đăng nhập, query hoặc fragment.')
  }

  return url.href.replace(/\/+$/, '')
}

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m7 14 4-4 4 3 6-7" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 16 9 5 9-5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" transform="translate(-1 -1) scale(1.08)" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.7c-1.1 1-1.9 1.3-1.9 2.8" /><path d="M12 17h.01" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    arrowUp: <><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></>,
    arrowDown: <><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 9h18" /><path d="M16 14h2" /><path d="M6 5V3h12v2" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    pulse: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" /></>,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="m3 3 18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.3 4.3" /><path d="M6.6 6.6C3.8 8.5 2 12 2 12s3.5 7 10 7a10.4 10.4 0 0 0 5.4-1.5" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></>,
  }

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}

function LiveCandlestickChart({ chart, quote }) {
  const [hoveredIndex, setHoveredIndex] = useState(null)

  const candles = chart?.candles ?? []
  const digits = chart?.digits ?? quote?.digits ?? 5

  if (!candles.length) {
    return (
      <div className="candle-empty">
        {chart?.error || 'Kết nối EA MT5 để hiển thị biểu đồ nến và giá trực tiếp từ thị trường.'}
      </div>
    )
  }

  const width = 760
  const height = 220
  const padTop = 14
  const padBottom = 18
  const plotHeight = height - padTop - padBottom

  let minPrice = Math.min(...candles.map((item) => item.low))
  let maxPrice = Math.max(...candles.map((item) => item.high))
  if (quote?.available && typeof quote.bid === 'number') {
    minPrice = Math.min(minPrice, quote.bid)
    maxPrice = Math.max(maxPrice, quote.bid)
  }
  const range = Math.max(maxPrice - minPrice, 1e-6)
  const priceToY = (price) => padTop + ((maxPrice - price) / range) * plotHeight

  const step = width / candles.length
  const bodyWidth = Math.max(3, Math.min(10, step * 0.62))

  const activeCandle = hoveredIndex !== null && candles[hoveredIndex] ? candles[hoveredIndex] : candles[candles.length - 1]
  const bidY = quote?.available && typeof quote.bid === 'number' ? priceToY(quote.bid) : null

  return (
    <div className="candle-chart-box">
      {activeCandle && (
        <div className="ohlc-bar">
          <span>{formatTime(activeCandle.time)}</span>
          <span>O: <strong>{formatPrice(activeCandle.open, digits)}</strong></span>
          <span>H: <strong>{formatPrice(activeCandle.high, digits)}</strong></span>
          <span>L: <strong>{formatPrice(activeCandle.low, digits)}</strong></span>
          <span>C: <strong>{formatPrice(activeCandle.close, digits)}</strong></span>
          <span>Vol: <strong>{activeCandle.volume}</strong></span>
        </div>
      )}
      <div className="candle-wrap">
        <div className="candle-y-labels">
          <span>{formatPrice(maxPrice, digits)}</span>
          <span>{formatPrice((maxPrice + minPrice) / 2, digits)}</span>
          <span>{formatPrice(minPrice, digits)}</span>
        </div>
        <svg
          className="candle-svg"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <path className="chart-grid-line" d={`M0 ${padTop}H${width}M0 ${padTop + plotHeight / 2}H${width}M0 ${padTop + plotHeight}H${width}`} />
          {bidY !== null && (
            <line
              x1="0"
              x2={width}
              y1={bidY}
              y2={bidY}
              stroke="#7557dc"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          )}
          {candles.map((candle, index) => {
            const xCenter = index * step + step / 2
            const bullish = candle.close >= candle.open
            const color = bullish ? '#28a67a' : '#dc6f63'
            const yHigh = priceToY(candle.high)
            const yLow = priceToY(candle.low)
            const yOpen = priceToY(candle.open)
            const yClose = priceToY(candle.close)
            const rectTop = Math.min(yOpen, yClose)
            const rectHeight = Math.max(1.8, Math.abs(yClose - yOpen))

            return (
              <g
                key={candle.time}
                onMouseEnter={() => setHoveredIndex(index)}
              >
                <rect
                  x={index * step}
                  y={0}
                  width={step}
                  height={height}
                  fill={hoveredIndex === index ? '#7557dc0d' : 'transparent'}
                />
                <line x1={xCenter} x2={xCenter} y1={yHigh} y2={yLow} stroke={color} strokeWidth="1.3" />
                <rect
                  x={xCenter - bodyWidth / 2}
                  y={rectTop}
                  width={bodyWidth}
                  height={rectHeight}
                  rx="1"
                  fill={color}
                />
              </g>
            )
          })}
        </svg>
        <div className="candle-x-labels">
          <span>{formatShortTime(candles[0]?.time, chart.timeframe)}</span>
          <span>{formatShortTime(candles[Math.floor(candles.length / 2)]?.time, chart.timeframe)}</span>
          <span>{formatShortTime(candles[candles.length - 1]?.time, chart.timeframe)}</span>
        </div>
      </div>
    </div>
  )
}

function App() {
  const [accountMode, setAccountMode] = useState('demo')
  const [showRealConfirm, setShowRealConfirm] = useState(false)
  const [showConnectionDialog, setShowConnectionDialog] = useState(false)
  const [notice, setNotice] = useState('')
  const [tradeCount, setTradeCount] = useState('3')
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null)
  const [isWindowsPlatform, setIsWindowsPlatform] = useState(false)
  const [isAppInstalled, setIsAppInstalled] = useState(false)

  const [watchedSymbols, setWatchedSymbols] = useState(defaultSymbols)
  const [customSymbolInput, setCustomSymbolInput] = useState('')
  const [symbol, setSymbol] = useState('EURUSD')
  const [timeframe, setTimeframe] = useState('H1')

  const [apiUrl, setApiUrl] = useState(getDefaultApiUrl)
  const [apiToken, setApiToken] = useState('')

  const [bridgeHealth, setBridgeHealth] = useState(null)
  const [connectionError, setConnectionError] = useState('')
  const [isConnecting, setIsConnecting] = useState(false)
  const [mt5Data, setMt5Data] = useState(null)
  const [isConnected, setIsConnected] = useState(false)

  function notify(message) {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 4000)
  }

  useEffect(() => {
    const platform = window.navigator.userAgentData?.platform
      ?? window.navigator.platform
      ?? window.navigator.userAgent
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true
    setIsWindowsPlatform(/windows|win32|win64/i.test(platform))
    setIsAppInstalled(standalone)

    const handleInstallPrompt = (event) => {
      event.preventDefault()
      setDeferredInstallPrompt(event)
    }
    const handleAppInstalled = () => {
      setIsAppInstalled(true)
      setDeferredInstallPrompt(null)
      setNotice('TradePilot đã được cài đặt trên Windows.')
      window.setTimeout(() => setNotice(''), 4000)
    }

    window.addEventListener('beforeinstallprompt', handleInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  async function installWindowsApp() {
    if (!deferredInstallPrompt) {
      notify('Trong Edge: mở menu ⋯ → Apps → Install this site as an app. Trong Chrome: menu ⋮ → Save and share → Install page as app.')
      return
    }

    try {
      await deferredInstallPrompt.prompt()
      const { outcome } = await deferredInstallPrompt.userChoice
      setDeferredInstallPrompt(null)
      if (outcome === 'accepted') {
        setIsAppInstalled(true)
        notify('Đang cài TradePilot trên Windows.')
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Lỗi không xác định.'
      notify(`Không mở được trình cài PWA: ${message}`)
    }
  }

  function selectMode(mode) {
    if (mode === accountMode) return
    if (mode === 'real') {
      setShowRealConfirm(true)
      return
    }
    setAccountMode('demo')
    setMt5Data(null)
    setIsConnected(false)
    notify('Đã chuyển sang chế độ Demo.')
  }

  function confirmRealMode() {
    setAccountMode('real')
    setMt5Data(null)
    setIsConnected(false)
    setShowRealConfirm(false)
    setShowConnectionDialog(true)
    notify('Đã chọn Real. Hãy chuyển terminal MT5 sang tài khoản Real trước khi kết nối.')
  }

  function switchModalMode(mode) {
    setAccountMode(mode)
    setConnectionError('')
  }

  async function checkBridgeHealth(targetUrl = apiUrl) {
    try {
      const baseUrl = getBridgeBaseUrl(targetUrl)
      const response = await fetch(`${baseUrl}/health`)
      if (!response.ok) throw new Error('Bridge error')
      const payload = await response.json()
      setBridgeHealth({ online: true, ...payload })
      return payload
    } catch {
      setBridgeHealth({ online: false })
      return null
    }
  }

  function openConnectionDialog() {
    setConnectionError('')
    setShowConnectionDialog(true)
    void checkBridgeHealth(apiUrl)
  }

  function closeConnectionDialog() {
    setConnectionError('')
    setShowConnectionDialog(false)
  }

  function buildAuthHeaders(tokenOverride) {
    const token = (tokenOverride ?? apiToken).trim()
    const headers = {}
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
    return headers
  }

  function buildDashboardUrl(mode = accountMode) {
    return `${getBridgeBaseUrl(apiUrl)}/api/mt5/dashboard?mode=${encodeURIComponent(mode)}`
  }

  function buildDashboardConfig(mode = accountMode) {
    return {
      mode,
      symbols: Array.from(new Set([...watchedSymbols, symbol])),
      chart_symbol: symbol,
      timeframe,
    }
  }

  async function saveDashboardConfig(baseUrl, mode = accountMode, token = apiToken) {
    const response = await fetch(`${baseUrl}/api/mt5/config`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...buildAuthHeaders(token),
      },
      body: JSON.stringify(buildDashboardConfig(mode)),
    })
    await readResponse(response)
  }

  async function readResponse(response) {
    let payload
    try {
      payload = await response.json()
    } catch {
      throw new Error('Backend trả về dữ liệu không hợp lệ.')
    }
    if (!response.ok) {
      throw new Error(typeof payload.detail === 'string' ? payload.detail : `Yêu cầu thất bại (${response.status}).`)
    }
    return payload
  }

  useEffect(() => {
    void checkBridgeHealth(apiUrl)
  }, [])

  useEffect(() => {
    if (!isConnected) return undefined

    let active = true
    const refresh = async () => {
      try {
        const response = await fetch(buildDashboardUrl(), {
          headers: buildAuthHeaders(),
        })
        const payload = await readResponse(response)
        if (active) setMt5Data(payload)
      } catch (error) {
        if (!active) return
        const message = error instanceof Error ? error.message : 'Không thể cập nhật dữ liệu MT5.'
        setConnectionError(message)
        notify(message)
        setMt5Data(null)
        setIsConnected(false)
      }
    }

    void refresh()
    const timer = window.setInterval(refresh, 3000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [accountMode, apiToken, apiUrl, isConnected])

  useEffect(() => {
    if (!isConnected || !apiToken.trim()) return undefined
    let active = true
    const timer = window.setTimeout(async () => {
      try {
        await saveDashboardConfig(getBridgeBaseUrl(apiUrl))
      } catch (error) {
        if (!active) return
        const message = error instanceof Error ? error.message : 'Không thể cập nhật cấu hình biểu đồ.'
        setConnectionError(message)
        notify(message)
      }
    }, 200)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [accountMode, apiToken, apiUrl, isConnected, symbol, timeframe, watchedSymbols])

  async function connectDashboard(event) {
    event.preventDefault()
    setConnectionError('')

    let baseUrl
    try {
      baseUrl = getBridgeBaseUrl(apiUrl)
    } catch (error) {
      setConnectionError(error instanceof Error ? error.message : 'Địa chỉ cầu nối không hợp lệ.')
      return
    }

    if (!apiToken.trim()) {
      setConnectionError('Hãy nhập API token của dashboard. Token này khác với push token của EA.')
      return
    }

    setIsConnecting(true)
    try {
      await saveDashboardConfig(baseUrl)
      const response = await fetch(buildDashboardUrl(), { headers: buildAuthHeaders() })
      const payload = await readResponse(response)
      setMt5Data(payload)
      setIsConnected(true)
      setShowConnectionDialog(false)
      notify(`Đã kết nối dữ liệu MT5 ${payload.account.mode.toUpperCase()} · #${payload.account.login} (${payload.account.server}).`)
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      setConnectionError(
        message === 'Failed to fetch'
          ? 'Không kết nối được tới API trên máy Mac. Hãy kiểm tra FastAPI, MT5 và EA đang chạy.'
          : message || 'Chưa nhận được dữ liệu MT5 mới. Kiểm tra EA và token trong MT5.',
      )
    } finally {
      setIsConnecting(false)
    }
  }

  async function disconnectMt5() {
    let disconnectMessage = 'Đã ngắt kết nối dashboard MT5.'
    try {
      const baseUrl = getBridgeBaseUrl(apiUrl)
      const response = await fetch(`${baseUrl}/api/mt5/logout`, {
        method: 'POST',
        headers: buildAuthHeaders(),
      })
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(typeof payload.detail === 'string' ? payload.detail : `Yêu cầu thất bại (${response.status}).`)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể xóa snapshot trên API.'
      disconnectMessage = `Dashboard đã ngắt kết nối, nhưng API chưa xác nhận xóa snapshot: ${message}`
    }
    setMt5Data(null)
    setIsConnected(false)
    notify(disconnectMessage)
  }

  function addSymbolToWatchlist(nextSymbol) {
    const clean = nextSymbol.trim().toUpperCase()
    if (!clean) return
    if (!/^[A-Z0-9._-]{1,32}$/.test(clean)) {
      notify('Mã chỉ được chứa chữ cái, số, dấu chấm, gạch dưới hoặc gạch nối.')
      return
    }
    if (!watchedSymbols.includes(clean) && watchedSymbols.length >= 20) {
      notify('Danh sách theo dõi tối đa 20 mã.')
      return
    }
    setWatchedSymbols((prev) => (prev.includes(clean) ? prev : [...prev, clean]))
    setSymbol(clean)
    setCustomSymbolInput('')
    notify(`Đã chọn mã ${clean} để theo dõi dữ liệu trực tiếp.`)
  }

  function removeSymbolFromWatchlist(targetSymbol, event) {
    event.stopPropagation()
    if (watchedSymbols.length <= 1) return
    const nextList = watchedSymbols.filter((item) => item !== targetSymbol)
    setWatchedSymbols(nextList)
    if (symbol === targetSymbol) {
      setSymbol(nextList[0])
    }
  }

  const positions = mt5Data?.positions ?? []
  const quotes = mt5Data?.quotes ?? watchedSymbols.map((marketSymbol) => ({
    symbol: marketSymbol,
    available: false,
    error: 'Chưa kết nối EA MT5',
  }))
  const activeQuote = quotes.find((item) => item.symbol === symbol)
  const deals = mt5Data?.deals ?? []
  const history = mt5Data?.history ?? []
  const currency = mt5Data?.account.currency ?? 'USD'
  const chartValues = history.map((point) => point.cumulative_pnl)
  const chartMinimum = Math.min(0, ...chartValues)
  const chartMaximum = Math.max(0, ...chartValues)
  const chartRange = Math.max(chartMaximum - chartMinimum, 1)
  const chartCoordinates = history.map((point, index) => {
    const x = history.length < 2 ? 360 : (index / (history.length - 1)) * 720
    const y = 186 - ((point.cumulative_pnl - chartMinimum) / chartRange) * 176
    return `${x},${y}`
  })

  const todayLabel = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date()).toLocaleUpperCase('vi-VN')

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="TradePilot trang chủ">
          <span className="brand-mark"><Icon name="pulse" size={21} /></span>
          <span>trade<span className="brand-accent">pilot</span></span>
        </a>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Điều hướng chính">
          <a className="nav-item active" href="#overview"><Icon name="grid" /> Tổng quan</a>
          <a className="nav-item" href="#market"><Icon name="pulse" /> Bảng giá & Biểu đồ</a>
          <a className="nav-item" href="#positions"><Icon name="chart" /> Vị thế MT5 <span className="nav-count">{mt5Data ? positions.length : '—'}</span></a>
          <a className="nav-item" href="#activity"><Icon name="clock" /> Lịch sử giao dịch</a>
        </nav>

        <div className="workspace-label second-label">PREFERENCES</div>
        <nav className="side-nav" aria-label="Tùy chọn">
          <a className="nav-item" href="#settings"><Icon name="settings" /> Cấu hình theo dõi</a>
          <button className="nav-item nav-button" onClick={openConnectionDialog}><Icon name="wallet" /> Tài khoản MT5</button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><Icon name="shield" size={17} /></span>
            <strong>Giao dịch có rủi ro</strong>
            <p>Dashboard đọc trực tiếp số liệu thật từ MT5 cho cả Demo và Real.</p>
            <a href="#risk">Tìm hiểu thêm <Icon name="chevron" size={13} /></a>
          </div>
          <div className="profile">
            <div className="avatar">{mt5Data ? String(mt5Data.account.name || 'M').slice(0, 1).toUpperCase() : 'M'}</div>
            <div className="profile-info">
              <strong>{mt5Data ? (mt5Data.account.name || `MT5 #${mt5Data.account.login}`) : 'Chưa kết nối'}</strong>
              <span>{mt5Data ? `#${mt5Data.account.login} · ${mt5Data.account.server}` : 'MT5 Demo / Real'}</span>
            </div>
            <button
              className="icon-button profile-menu"
              aria-label="Quản lý kết nối MT5"
              onClick={openConnectionDialog}
            >
              •••
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={14} /><strong>Tổng quan MT5</strong></div>
          <div className="topbar-actions">
            <div className="connection-state">
              <span className={isConnected ? 'status-dot online' : 'status-dot offline'} />
              {isConnected && mt5Data
                ? `MT5 ${mt5Data.account.mode.toUpperCase()} #${mt5Data.account.login} · LIVE`
                : 'Chưa kết nối EA MT5'}
            </div>
            {isWindowsPlatform && !isAppInstalled && (
              <button
                type="button"
                className="install-app-button"
                onClick={installWindowsApp}
                aria-label="Cài TradePilot trên Windows"
              >
                <Icon name="download" size={14} />
                {deferredInstallPrompt ? 'Cài ứng dụng' : 'Cài trên Windows'}
              </button>
            )}
            {isConnected && (
              <button className="disconnect-button" onClick={disconnectMt5}>Ngắt dashboard</button>
            )}
            <button className="connect-button" onClick={openConnectionDialog}>
              <span className="connect-dot" /> {isConnected ? 'Đổi chế độ MT5' : 'Kết nối MT5'}
            </button>
          </div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">{todayLabel}</p>
              <h1>Tổng quan tài khoản MT5 <span className="wave">✦</span></h1>
              <p className="welcome-subtitle">
                {mt5Data
                  ? `${mt5Data.account.company} · Máy chủ ${mt5Data.account.server} · Đòn bẩy 1:${mt5Data.account.leverage}`
                  : 'Kết nối EA MT5 Demo hoặc Real để xem số dư, giá thị trường và vị thế thực tế.'}
              </p>
            </div>
            <div className="account-switcher" aria-label="Chọn môi trường tài khoản">
              <button className={accountMode === 'demo' ? 'mode-option selected demo-selected' : 'mode-option'} onClick={() => selectMode('demo')}>
                <span className="mode-indicator" /> Demo
              </button>
              <button className={accountMode === 'real' ? 'mode-option selected real-selected' : 'mode-option'} onClick={() => selectMode('real')}>
                <span className="mode-indicator" /> Real
              </button>
            </div>
          </section>

          <div className={isConnected ? 'preview-banner live-banner' : 'preview-banner'}>
            <span className="preview-mark"><Icon name={isConnected ? 'pulse' : 'help'} size={15} /></span>
            <span>
              <strong>{isConnected ? 'Dữ liệu MT5 trực tiếp' : 'Chưa kết nối EA MT5'}</strong> ·{' '}
              {isConnected
                ? `Tài khoản #${mt5Data?.account.login} (${mt5Data?.account.mode.toUpperCase()}) · Cập nhật mỗi 3 giây · ${formatTime(mt5Data?.updated_at)}`
                : 'Đăng nhập trong terminal MT5, bật EA chỉ đọc và kết nối API token ở đây.'}
            </span>
            <button onClick={openConnectionDialog}>
              {isConnected ? 'Đổi chế độ' : 'Kết nối MT5'} <Icon name="chevron" size={13} />
            </button>
          </div>

          <section className="metrics-grid" aria-label="Chỉ số tài khoản">
            <article className="metric-card">
              <div className="metric-heading"><span>Số dư (Balance)</span><span className="metric-icon purple"><Icon name="wallet" size={17} /></span></div>
              <div className="metric-value">{formatCurrency(mt5Data?.account.balance, currency)}</div>
              <div className="metric-foot"><span>{mt5Data ? `#${mt5Data.account.login} · ${mt5Data.account.currency}` : 'Chờ kết nối EA'}</span></div>
            </article>
            <article className="metric-card">
              <div className="metric-heading"><span>Vốn chủ sở hữu (Equity)</span><span className="metric-icon green"><Icon name="chart" size={17} /></span></div>
              <div className="metric-value">{formatCurrency(mt5Data?.account.equity, currency)}</div>
              <div className="metric-foot">
                <span className={mt5Data && mt5Data.account.profit >= 0 ? 'positive-text' : mt5Data ? 'negative-text' : ''}>
                  {mt5Data ? `Lãi/lỗ thả nổi: ${formatCurrency(mt5Data.account.profit, currency)}` : 'Equity MT5 hiện tại'}
                </span>
              </div>
            </article>
            <article className="metric-card">
              <div className="metric-heading"><span>P/L deals hôm nay (UTC)</span><span className="metric-icon blue"><Icon name="layers" size={17} /></span></div>
              <div className={`metric-value ${mt5Data?.daily_pnl >= 0 ? 'positive-text' : mt5Data ? 'negative-text' : ''}`}>{formatCurrency(mt5Data?.daily_pnl, currency)}</div>
              <div className="metric-foot"><span>{mt5Data ? `Margin level: ${mt5Data.account.margin_level.toFixed(1)}%` : 'Tính theo ngày UTC'}</span></div>
            </article>
            <article className="metric-card">
              <div className="metric-heading"><span>Vị thế đang mở</span><span className="metric-icon amber"><Icon name="pulse" size={17} /></span></div>
              <div className="metric-value">{mt5Data ? positions.length : '—'}</div>
              <div className="metric-foot"><span>{mt5Data ? `Free margin ${formatCurrency(mt5Data.account.margin_free, currency)}` : 'Chờ kết nối EA'}</span></div>
            </article>
          </section>

          <section className="panel market-panel" id="market" aria-label="Bảng giá và biểu đồ MT5">
            <div className="panel-header market-top-header">
              <div>
                <h2>Bảng giá thị trường <span className={isConnected ? 'live-pill' : 'section-count'}>{isConnected ? 'LIVE' : 'MT5'}</span></h2>
                <p>Giá Bid / Ask, Spread và biến động thực tế từ terminal MT5. Nhấn vào từng mã để xem biểu đồ nến.</p>
              </div>
              <form
                className="symbol-add-form"
                onSubmit={(event) => {
                  event.preventDefault()
                  addSymbolToWatchlist(customSymbolInput)
                }}
              >
                <div className="symbol-input-wrap">
                  <input
                    type="text"
                    value={customSymbolInput}
                    onChange={(event) => setCustomSymbolInput(event.target.value)}
                    placeholder="Thêm mã (vd: EURUSD, BTCUSD)..."
                    aria-label="Thêm mã giao dịch"
                  />
                </div>
                <button type="submit" className="add-symbol-button">
                  <Icon name="plus" size={14} /> Thêm mã
                </button>
              </form>
            </div>

            <div className="quotes-grid">
              {quotes.map((quote) => {
                const isSelected = quote.symbol === symbol
                return (
                  <div
                    className={`quote-card ${isSelected ? 'selected-quote' : ''}`}
                    key={quote.symbol}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSymbol(quote.symbol)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSymbol(quote.symbol)
                      }
                    }}
                  >
                    <div className="quote-symbol">
                      <strong>{quote.symbol}</strong>
                      <div className="quote-card-actions">
                        {typeof quote.change_pct === 'number' && (
                          <span className={`quote-change ${quote.change_pct >= 0 ? 'positive-text' : 'negative-text'}`}>
                            {formatSignedPercent(quote.change_pct)}
                          </span>
                        )}
                        <span className={quote.available ? 'quote-live-dot' : 'quote-wait-dot'} />
                        {watchedSymbols.length > 1 && watchedSymbols.includes(quote.symbol) && (
                          <button
                            type="button"
                            className="quote-remove"
                            aria-label={`Xóa ${quote.symbol}`}
                            onClick={(event) => removeSymbolFromWatchlist(quote.symbol, event)}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                    {quote.available ? (
                      <>
                        <div className="quote-values">
                          <span><small>BID</small><strong>{formatPrice(quote.bid, quote.digits)}</strong></span>
                          <span><small>ASK</small><strong>{formatPrice(quote.ask, quote.digits)}</strong></span>
                        </div>
                        <div className="quote-meta">
                          <span>Spread: {quote.spread_points ?? 0} pts</span>
                          <span>{formatShortTime(quote.time, 'M1')}</span>
                        </div>
                      </>
                    ) : (
                      <p className="quote-error">{quote.error}</p>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="active-symbol-panel">
              <div className="active-symbol-header">
                <div className="active-symbol-title">
                  <span className="symbol-badge">{symbol}</span>
                  <div>
                    <strong>{activeQuote?.available
                      ? (activeQuote.description || symbol)
                      : `${symbol} · Chờ dữ liệu MT5`}</strong>
                    <small>
                      {activeQuote?.available
                        ? `Bid ${formatPrice(activeQuote.bid, activeQuote.digits)} · Ask ${formatPrice(activeQuote.ask, activeQuote.digits)} · Spread ${activeQuote.spread_points ?? 0} points`
                        : 'Kết nối MT5 để xem giá Bid/Ask và nến thực tế của mã này'}
                    </small>
                  </div>
                </div>
                <div className="active-symbol-stats">
                  {activeQuote?.available && (
                    <>
                      <div><small>CAO NGÀY</small><strong>{formatPrice(activeQuote.day_high, activeQuote.digits)}</strong></div>
                      <div><small>THẤP NGÀY</small><strong>{formatPrice(activeQuote.day_low, activeQuote.digits)}</strong></div>
                      <div>
                        <small>BIẾN ĐỘNG</small>
                        <strong className={activeQuote.change_pct >= 0 ? 'positive-text' : 'negative-text'}>
                          {formatSignedPercent(activeQuote.change_pct)}
                        </strong>
                      </div>
                    </>
                  )}
                  <div className="timeframe-tabs" role="group" aria-label="Khung thời gian biểu đồ">
                    {timeframes.map((tf) => (
                      <button
                        type="button"
                        key={tf}
                        className={timeframe === tf ? 'tf-button active' : 'tf-button'}
                        onClick={() => setTimeframe(tf)}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <LiveCandlestickChart chart={mt5Data?.chart} quote={activeQuote} />
            </div>
          </section>

          <section className="primary-grid">
            <article className="panel performance-panel">
              <div className="panel-header">
                <div><h2>Lãi / lỗ từ deals</h2><p>7 ngày gần nhất · theo giờ UTC</p></div>
                <span className="market-updated">{mt5Data ? 'Dữ liệu MT5' : 'Chưa kết nối'}</span>
              </div>
              <div className="chart-summary"><strong>{formatCurrency(history.at(-1)?.cumulative_pnl, currency)}</strong><small>lãi / lỗ cộng dồn 7 ngày</small></div>
              {mt5Data ? (
                <>
                  <div className="chart-wrap" role="img" aria-label="Biểu đồ lãi lỗ từ các deals MT5 trong 7 ngày">
                    <div className="chart-y-labels"><span>{formatCurrency(chartMaximum, currency)}</span><span>{formatCurrency((chartMaximum + chartMinimum) / 2, currency)}</span><span>{formatCurrency(chartMinimum, currency)}</span></div>
                    <svg className="performance-chart" viewBox="0 0 720 205" preserveAspectRatio="none" aria-hidden="true">
                      <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7955e8" stopOpacity=".17" /><stop offset="100%" stopColor="#7955e8" stopOpacity="0" /></linearGradient></defs>
                      <path className="chart-grid-line" d="M0 10H720M0 98H720M0 186H720" />
                      {chartCoordinates.length > 0 && <polygon points={`0,186 ${chartCoordinates.join(' ')} 720,186`} fill="url(#chartFill)" />}
                      {chartCoordinates.length > 0 && <polyline points={chartCoordinates.join(' ')} fill="none" stroke="#7955e8" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />}
                    </svg>
                    <div className="chart-x-labels">{history.map((point) => <span key={point.date}>{point.date.slice(5)}</span>)}</div>
                  </div>
                  <div className="chart-legend"><span><i /> Tổng P/L từ deal</span><span className="chart-note">MT5 · UTC</span></div>
                </>
              ) : <div className="chart-empty">Kết nối EA MT5 để tải lịch sử thật.</div>}
            </article>

            <article className="panel bot-panel" id="strategy">
              <div className="panel-header bot-title-row"><div><h2>Thông tin kết nối MT5</h2><p>Chế độ chỉ đọc trực tiếp</p></div><span className={isConnected ? 'bot-status connected-status' : 'bot-status'}><i />{isConnected ? 'EA kết nối · LIVE' : 'Chờ EA MT5'}</span></div>
              <div className="bot-visual">
                <div className="bot-orbit orbit-one" /><div className="bot-orbit orbit-two" />
                <div className="bot-core"><Icon name="spark" size={27} /></div>
              </div>
              <div className="bot-message">
                <strong>{isConnected && mt5Data ? `#${mt5Data.account.login} · ${mt5Data.account.mode.toUpperCase()}` : 'Chưa kết nối tài khoản MT5'}</strong>
                <span>{isConnected ? `Đang đồng bộ trực tiếp từ ${mt5Data.account.server}` : 'Hỗ trợ Demo và Real qua terminal MT5 trên Mac.'}</span>
              </div>
              <div className="bot-divider" />
              <div className="bot-detail"><span><i className="detail-dot purple-dot" /> Máy chủ</span><strong>{mt5Data ? mt5Data.account.server : 'Chưa kết nối EA'}</strong></div>
              <div className="bot-detail"><span><i className="detail-dot grey-dot" /> Cặp đang xem</span><strong>{symbol} ({timeframe})</strong></div>
              <button className="start-bot-button" onClick={openConnectionDialog}>
                {isConnected ? 'Đổi chế độ MT5' : 'Kết nối EA MT5'} <Icon name="chevron" size={15} />
              </button>
              <p className="bot-disclaimer"><Icon name="shield" size={13} /> Chỉ hiển thị snapshot thực được EA gửi từ terminal MT5.</p>
            </article>
          </section>

          <section className="lower-grid">
            <article className="panel positions-panel" id="positions">
              <div className="panel-header">
                <div><h2>Vị thế MT5 <span className="section-count">{mt5Data ? positions.length : '—'}</span></h2><p>Các lệnh đang mở trong tài khoản</p></div>
                {isConnected ? <span className="market-updated">Live · cập nhật mỗi 3 giây</span> : <button className="text-button" onClick={openConnectionDialog}>Đăng nhập MT5 <Icon name="chevron" size={14} /></button>}
              </div>
              <div className="table-scroll">
                <table>
                  <thead><tr><th>TÀI SẢN</th><th>LOẠI</th><th>KHỐI LƯỢNG</th><th>GIÁ VÀO</th><th>GIÁ HIỆN TẠI</th><th>LÃI / LỖ</th></tr></thead>
                  <tbody>{positions.length ? positions.map((position) => (
                    <tr key={position.ticket} onClick={() => setSymbol(position.symbol)} className="clickable-row">
                      <td><div className="asset-cell"><span className={`asset-icon ${position.symbol === 'XAUUSD' ? 'gold' : ''}`}>{position.symbol.slice(0, 2)}</span><span><strong>{position.symbol}</strong><small>MT5 · #{position.ticket}</small></span></div></td>
                      <td><span className={`side-pill ${position.side.toLowerCase()}`}>{position.side}</span></td>
                      <td>{position.volume}</td><td>{formatPrice(position.price_open, position.digits)}</td><td>{formatPrice(position.price_current, position.digits)}</td><td className={position.profit >= 0 ? 'positive-text' : 'negative-text'}>{formatCurrency(position.profit, currency)}</td>
                    </tr>
                  )) : <tr><td className="empty-table" colSpan="6">{mt5Data ? 'Hiện không có vị thế nào đang mở.' : 'Đăng nhập MT5 để xem vị thế thật.'}</td></tr>}</tbody>
                </table>
              </div>
            </article>

            <article className="panel settings-panel" id="settings">
              <div className="panel-header"><div><h2>Cấu hình nhanh</h2><p>Chọn mã theo dõi ưu tiên</p></div><button className="settings-shortcut" aria-label="Đăng nhập MT5" onClick={openConnectionDialog}><Icon name="settings" size={17} /></button></div>
              <label className="setting-row"><span><strong>Giới hạn tham khảo</strong><small>Chưa tự động vào lệnh</small></span><select value={tradeCount} onChange={(event) => setTradeCount(event.target.value)} aria-label="Số lệnh tối đa"><option value="3">3 lệnh</option><option value="4">4 lệnh</option></select></label>
              <label className="setting-row"><span><strong>Cặp đang xem</strong><small>Hiển thị trên biểu đồ nến</small></span><select value={symbol} onChange={(event) => setSymbol(event.target.value)} aria-label="Cặp giao dịch">{watchedSymbols.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              <div className="risk-note"><Icon name="shield" size={15} /><span><strong>Chế độ chỉ đọc an toàn</strong><small>Hiển thị toàn bộ dữ liệu thật từ MT5 mà không tự đặt lệnh.</small></span></div>
              <button className="save-settings" onClick={openConnectionDialog}>{isConnected ? 'Cập nhật kết nối MT5' : 'Đăng nhập MT5 ngay'}</button>
            </article>
          </section>

          <section className="panel activity-panel" id="activity">
            <div className="panel-header"><div><h2>Giao dịch đã đóng</h2><p>Deals gần nhất từ MT5</p></div>{isConnected ? <span className="market-updated">Cập nhật mỗi 3 giây</span> : <button className="text-button" onClick={openConnectionDialog}>Đăng nhập MT5 <Icon name="chevron" size={14} /></button>}</div>
            <div className="activity-list">{deals.length ? deals.map((deal) => (
              <div className="activity-row" key={deal.ticket}>
                <span className={`activity-icon ${deal.side.toLowerCase()}`}><Icon name={deal.side === 'BUY' ? 'arrowUp' : 'arrowDown'} size={15} /></span>
                <span className="activity-symbol"><strong>{deal.symbol}</strong><small>{deal.side} · {deal.volume} lot</small></span>
                <span className="activity-time">{formatTime(deal.time)}</span>
                <strong className={deal.profit >= 0 ? 'positive-text' : 'negative-text'}>{formatCurrency(deal.profit, currency)}</strong>
                <span className="activity-complete">{deal.status}</span>
              </div>
            )) : <p className="activity-empty">{mt5Data ? 'Chưa có giao dịch đóng trong 7 ngày qua.' : 'Đăng nhập MT5 để xem lịch sử thật.'}</p>}</div>
          </section>

          <footer className="page-footer" id="risk"><span>© 2026 TradePilot · {isConnected ? 'Dữ liệu MT5 trực tiếp' : 'Chưa đăng nhập MT5'}</span><span><Icon name="shield" size={13} /> Giao dịch có rủi ro. Không đảm bảo lợi nhuận.</span></footer>
        </div>
      </main>

      {notice && <div className="toast" role="status"><span className="toast-mark"><Icon name="help" size={15} /></span>{notice}<button onClick={() => setNotice('')} aria-label="Đóng thông báo"><Icon name="close" size={15} /></button></div>}

      {showRealConfirm && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowRealConfirm(false) }}>
          <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="real-title">
            <button className="modal-close icon-button" onClick={() => setShowRealConfirm(false)} aria-label="Đóng"><Icon name="close" size={18} /></button>
            <span className="modal-warning"><Icon name="shield" size={22} /></span>
            <p className="eyebrow">CHUYỂN MÔI TRƯỜNG</p>
            <h2 id="real-title">Đăng nhập tài khoản Real?</h2>
            <p className="modal-copy">Tài khoản Real sử dụng tiền thật. Dashboard hiện chỉ đọc dữ liệu thật từ MT5 và không tự gửi, sửa hay đóng lệnh.</p>
            <div className="modal-actions"><button className="cancel-button" onClick={() => setShowRealConfirm(false)}>Ở lại Demo</button><button className="confirm-button" onClick={confirmRealMode}>Tiếp tục đăng nhập Real</button></div>
          </section>
        </div>
      )}

      {showConnectionDialog && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeConnectionDialog() }}>
          <form className="confirm-modal connection-modal" role="dialog" aria-modal="true" aria-labelledby="connection-title" onSubmit={connectDashboard}>
            <button type="button" className="modal-close icon-button" onClick={closeConnectionDialog} aria-label="Đóng"><Icon name="close" size={18} /></button>
            <div className="modal-mode-row">
              <div className="account-switcher" role="group" aria-label="Chọn loại tài khoản MT5">
                <button
                  type="button"
                  className={accountMode === 'demo' ? 'mode-option selected demo-selected' : 'mode-option'}
                  onClick={() => switchModalMode('demo')}
                >
                  <span className="mode-indicator" /> Demo
                </button>
                <button
                  type="button"
                  className={accountMode === 'real' ? 'mode-option selected real-selected' : 'mode-option'}
                  onClick={() => switchModalMode('real')}
                >
                  <span className="mode-indicator" /> Real
                </button>
              </div>
              <span className={`bridge-pill ${bridgeHealth?.online ? 'online' : 'offline'}`}>
                {bridgeHealth?.online
                  ? (bridgeHealth.ea_connected ? 'EA MT5 đang gửi dữ liệu' : 'API sẵn sàng · chờ EA MT5')
                  : 'API chưa kết nối'}
              </span>
            </div>

            <h2 id="connection-title">Kết nối dữ liệu MT5 {accountMode === 'demo' ? 'Demo' : 'Real'}</h2>
            <p className="modal-copy">
              {accountMode === 'real'
                ? 'Chuyển terminal MT5 trên Mac sang tài khoản Real. Dashboard chỉ đọc số liệu; không gửi, sửa hay đóng lệnh.'
                : 'Đăng nhập tài khoản Demo trong terminal MT5 trên Mac. Dashboard nhận dữ liệu qua EA chỉ đọc.'}
            </p>

            <label className="connection-field">
              <span>Địa chỉ API trên Mac</span>
              <div className="bridge-url-row">
                <input
                  type="url"
                  required
                  value={apiUrl}
                  onChange={(event) => setApiUrl(event.target.value)}
                  placeholder="https://mac-name.tailnet.ts.net"
                />
                <button type="button" className="ping-button" onClick={() => checkBridgeHealth(apiUrl)}>
                  Kiểm tra
                </button>
              </div>
            </label>
            <label className="connection-field">
              <span>API token của dashboard</span>
              <input
                type="password"
                required
                autoComplete="off"
                value={apiToken}
                onChange={(event) => setApiToken(event.target.value)}
                placeholder="MT5_API_TOKEN"
              />
            </label>

            <p className="token-note">
              Không nhập mật khẩu MT5 ở đây. Đăng nhập trực tiếp trong terminal MT5, cài EA TradePilotReadOnly và đặt MT5_PUSH_TOKEN trong tham số EA.
            </p>
            {connectionError && <p className="connection-error" role="alert">{connectionError}</p>}

            <div className="modal-actions">
              <button type="button" className="cancel-button" onClick={closeConnectionDialog}>Hủy</button>
              <button
                type="submit"
                className={`confirm-button ${accountMode === 'demo' ? 'connection-submit' : ''}`}
                disabled={isConnecting}
              >
                {isConnecting ? 'Đang kiểm tra dữ liệu…' : `Kết nối ${accountMode === 'demo' ? 'Demo' : 'Real'}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default App
