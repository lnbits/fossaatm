// Adapted from FOSSA, copyright 2023 LNbits. Components are precompiled.
const {request, call, followTheme} = window.fossaatmBridge
const base = new URL(location.href).origin
const path = '/api/v1/ext/fossaatm/lnurl/'
const notify = message => Quasar.Notify.create({type: 'positive', message})
const error = e =>
  Quasar.Notify.create({
    type: 'negative',
    message: e.message || 'Request failed.'
  })
const open = url => request({action: 'navigation.open_new_tab', url})
const print = async (qr, receipt) => {
  const page = document.createElement('div')
  page.style.cssText = 'break-inside:avoid; overflow-wrap:anywhere'
  if (receipt) {
    const title = document.createElement('h1')
    title.textContent = 'ATM receipt for "' + receipt.title + '"'
    const hint = document.createElement('p')
    hint.textContent = 'Scan to open the claim page'
    const table = document.createElement('table')
    for (const [index, fields] of [
      ['Field', 'Value'],
      ...receipt.rows
    ].entries()) {
      const row = table.insertRow()
      for (const value of fields) {
        const cell = document.createElement(index === 0 ? 'th' : 'td')
        cell.textContent = value
        row.append(cell)
      }
    }
    page.append(title, hint, table)
  }
  const label = document.createElement('div')
  label.style.cssText =
    'text-align:center; font-family:sans-serif; font-size:12pt; width:56mm; margin:3mm auto; break-inside:avoid'
  label.textContent = 'FOSSA ATM'
  const image = document.createElement('img')
  image.alt = 'ATM claim QR code'
  image.width = image.height = 192
  image.style.display = 'block'
  image.style.margin = 'auto'
  const target = document.createElement('div')
  try {
    Vue.render(
      Vue.h(QrcodeVue.QrcodeCanvas, {
        value: qr,
        size: Math.round(576 / (window.devicePixelRatio || 1)),
        margin: 4,
        level: 'M'
      }),
      target
    )
    await Vue.nextTick()
    image.src = target.querySelector('canvas').toDataURL('image/png')
  } finally {
    Vue.render(null, target)
  }
  label.append(image)
  page.append(label)
  return request({action: 'ui.print_document', html: page.outerHTML})
}
async function copy(value) {
  try {
    await Quasar.copyToClipboard(value)
    notify('Copied to clipboard!')
  } catch {
    Quasar.Dialog.create({
      title: 'Copy this value',
      prompt: {model: value, type: 'textarea', readonly: true}
    })
  }
}

// BIP-173 with the LNURL human-readable prefix and no address-length restriction.
function encode(url) {
  const values = []
  let acc = 0,
    bits = 0
  for (const byte of new TextEncoder().encode(url)) {
    acc = (acc << 8) | byte
    bits += 8
    while (bits >= 5) {
      bits -= 5
      values.push((acc >>> bits) & 31)
    }
  }
  if (bits) values.push((acc << (5 - bits)) & 31)
  const hrp = [...'lnurl'].map(c => c.charCodeAt(0))
  const generators = [
    0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3
  ]
  let check = 1
  for (const v of [
    ...hrp.map(n => n >>> 5),
    0,
    ...hrp.map(n => n & 31),
    ...values,
    0,
    0,
    0,
    0,
    0,
    0
  ]) {
    const top = check >>> 25
    check = ((check & 0x1ffffff) << 5) ^ v
    for (let i = 0; i < 5; i++) if ((top >>> i) & 1) check ^= generators[i]
  }
  check ^= 1
  for (let i = 5; i >= 0; i--) values.push((check >>> (5 * i)) & 31)
  return (
    'LNURL1' + values.map(n => 'QPZRY9X8GF2TVDW0S3JN54KHCE6MUA7L'[n]).join('')
  )
}
function parse(input) {
  const raw = String(input || '').toUpperCase()
  if (!raw.startsWith('LNURL1') || raw.length > 1024)
    throw new Error('Invalid ATM code.')
  let bits = 0,
    acc = 0,
    bytes = []
  for (const char of raw.slice(6, -6)) {
    const value = 'QPZRY9X8GF2TVDW0S3JN54KHCE6MUA7L'.indexOf(char)
    if (value < 0) throw new Error('Invalid ATM code.')
    acc = (acc << 5) | value
    bits += 5
    if (bits >= 8) {
      bits -= 8
      bytes.push((acc >>> bits) & 255)
    }
  }
  const text = new TextDecoder().decode(new Uint8Array(bytes))
  if (encode(text) !== raw) throw new Error('Invalid LNURL checksum.')
  const url = new URL(text)
  const id = url.pathname.split('/').pop()
  if (
    url.origin !== base ||
    url.pathname !== path + id ||
    !/^[0-9a-f]{20}$/.test(id) ||
    url.username ||
    url.password ||
    url.hash ||
    !/^\?p=[A-Za-z0-9_-]{43}=?$/.test(url.search)
  )
    throw new Error('Invalid ATM URL.')
  return {id, p: url.searchParams.get('p')}
}
const code = {
  render: codeView,
  props: {value: String},
  emits: ['copy'],
  data: () => ({preview: false, image: '', nfc: 'NDEFReader' in window}),
  methods: {
    printCode() {
      return print(this.value)
    },
    saveImage() {
      const node = this.$el.querySelector('svg').cloneNode(true)
      node.removeAttribute('class')
      this.image =
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(new XMLSerializer().serializeToString(node))
      this.preview = true
    },
    async writeTag() {
      await new NDEFReader().write({
        records: [{recordType: 'url', data: this.value, lang: 'en'}]
      })
      notify('NFC tag written.')
    }
  }
}
function column(name, label = name) {
  return {name, label, field: name, align: 'left'}
}
const initial = () => ({
  show: false,
  data: {title: '', wallet: null, currency: null, profit: null, boltz: false}
})
const admin = {
  render: adminView,
  data: () => ({
    loading: false,
    filter: '',
    wallets: [],
    currency: [],
    fossa: [],
    atmLinks: [],
    formDialog: initial(),
    fossaTable: {
      pagination: {rowsPerPage: 10},
      columns: ['title', 'currency', 'wallet', 'key'].map(name => column(name))
    },
    atmTable: {
      pagination: {rowsPerPage: 10},
      columns: [
        column('id', 'ID'),
        column('fossa_id', 'FOSSA ID'),
        {...column('sats', 'Sats'), sortable: true},
        {...column('state', 'Status'), sortable: true},
        {
          ...column('timestamp', 'Date'),
          sortable: true,
          format: t =>
            new Date(t * 1000).toLocaleString('en-GB', {
              timeZoneName: 'short',
              hour12: true
            })
        }
      ]
    }
  }),
  async mounted() {
    const options = await call('/options')
    this.wallets = options.wallets
    this.fossaTable.columns.find(c => c.name === 'wallet').format = value =>
      this.wallets.find(w => w.value === value)?.label || 'Unavailable'
    this.currency = [...new Set(['USD', ...options.currencies, 'sat'])]
    await this.refresh()
  },
  methods: {
    open,
    async refresh() {
      this.loading = true
      try {
        const list = await call('/fossa')
        this.fossa = list.map(d => ({...d, key: '••••••••'}))
        this.atmLinks = await call('/atm')
      } finally {
        this.loading = false
      }
    },
    cancelFormDialog() {
      this.formDialog.show = false
    },
    closeFormDialog() {
      this.formDialog = initial()
    },
    openUpdateFossa(id) {
      this.formDialog = {
        show: true,
        data: {...this.fossa.find(f => f.id === id)}
      }
    },
    async sendFormData() {
      const {id, title, profit, wallet, currency} = this.formDialog.data
      if (
        !wallet ||
        !currency ||
        !title ||
        Number(profit) < 0 ||
        Number(profit) > 90
      )
        throw new Error('Review the wallet, title, currency and margin.')
      const {approved, grant} = await request({
        action: 'permissions.request_background_payment',
        grant: {
          walletId: wallet,
          maxAmount: 1000,
          destinationPolicy: 'external_allowed'
        }
      })
      if (!approved || grant?.destination_policy !== 'external_allowed')
        throw new Error('Approve a withdrawal limit for this wallet.')
      await call('/fossa' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', {
        title,
        profit: Number(profit),
        currency,
        wallet,
        base_url: base,
        boltz: false
      })
      this.formDialog.show = false
      await this.refresh()
    },
    remove(path, kind) {
      Quasar.Dialog.create({
        message: 'Are you sure you want to delete this ' + kind + '?',
        cancel: true
      }).onOk(async () => {
        try {
          await call(path, 'DELETE')
          await this.refresh()
        } catch (e) {
          error(e)
        }
      })
    },
    deleteFossa(id) {
      this.remove('/fossa/' + id, 'pay link')
    },
    deleteAtmLink(id) {
      this.remove('/atm/' + id, 'atm link')
    },
    copyDeviceString(id) {
      Quasar.Dialog.create({
        message:
          'Copy the private ATM device string? Anyone with this key can issue withdrawals.',
        cancel: true
      }).onOk(async () => {
        try {
          const data = await call('/fossa/' + id + '/provision', 'POST', {})
          await copy(data.device)
        } catch (e) {
          error(e)
        }
      })
    },
    async openAtmLink(id) {
      const data = await call('/atm/' + id + '/link', 'POST', {})
      return open(base + '/ext/fossaatm/atm?lightning=' + encode(data.url))
    },
    exportFossaCSV() {
      return this.csv(
        'devices',
        this.fossaTable.columns.filter(c => c.name !== 'key'),
        this.fossa
      )
    },
    exportATMCSV() {
      return this.csv('payments', this.atmTable.columns, this.atmLinks)
    },
    csv(name, columns, rows) {
      return request({
        action: 'ui.download_csv',
        filename: 'fossaatm-' + name + '.csv',
        columns: columns.map(c => c.label),
        rows: rows.map(row =>
          columns.map(c => (c.format ? c.format(row[c.name]) : row[c.name]))
        )
      })
    }
  }
}
function publicPage(context) {
  let timer
  return {
    render: publicView,
    data: () => ({
      lnurl: context.query.lightning,
      payment_id: context.routeParams.payment_id,
      data: null,
      tab: 'lnurl',
      ln: '',
      boltz: false,
      sending: false,
      error: ''
    }),
    computed: {
      amount_sat() {
        return this.data.amount
      },
      used() {
        return this.data.state !== 'ready'
      },
      recentpay() {
        return this.data.id
      },
      status() {
        return {
          paid: 'This ATM has been used.',
          pending: 'Withdrawal pending.',
          reserved: 'Withdrawal awaiting review. Do not retry.'
        }[this.data.state]
      },
      claimUrl() {
        return base + '/ext/fossaatm/atm?lightning=' + this.lnurl
      },
      rows() {
        return [
          ['Payment ID', this.data.id],
          ['Amount', this.data.sats + ' Sats'],
          ['Device', this.data.title + ' (' + this.data.fossa_id + ')'],
          [
            'Claimed',
            this.data.state === 'paid'
              ? 'True'
              : this.data.state === 'ready'
                ? 'False'
                : this.data.state
          ]
        ]
      }
    },
    mounted() {
      this.refresh()
    },
    beforeUnmount() {
      clearTimeout(timer)
    },
    methods: {
      copyText: copy,
      receipt() {
        return open(
          base +
            '/ext/fossaatm/print/' +
            this.data.id +
            '?lightning=' +
            this.lnurl
        )
      },
      printReceipt() {
        return print(this.claimUrl, {title: this.data.title, rows: this.rows})
      },
      async refresh() {
        clearTimeout(timer)
        try {
          const {id, p} = parse(this.lnurl)
          const data = await call('/claim/' + id, 'POST', {p})
          if (this.payment_id && this.payment_id !== data.id)
            throw new Error('Invalid receipt.')
          this.data = data
          if (!this.payment_id && ['ready', 'pending'].includes(data.state))
            timer = setTimeout(() => this.refresh(), 4000)
        } catch (e) {
          this.error = e.message
        }
      },
      async sendLNaddress() {
        if (this.sending) return
        this.sending = true
        clearTimeout(timer)
        try {
          const {id, p} = parse(this.lnurl)
          await call('/ln/' + id, 'POST', {p, withdraw_request: this.ln})
          this.ln = ''
          notify('Payment successful')
        } finally {
          this.sending = false
          await this.refresh()
        }
      }
    }
  }
}
async function start() {
  const context = await request({action: 'context'})
  const app = Vue.createApp(context.public ? publicPage(context) : admin)
  app.use(Quasar, {plugins: {Notify: Quasar.Notify, Dialog: Quasar.Dialog}})
  app.component('qrcode-vue', QrcodeVue.default)
  app.component('atm-code', code)
  app.config.errorHandler = error
  await followTheme()
  app.mount('#fossaatm')
}
start().catch(e => {
  document.querySelector('#fossaatm').textContent = e.message
})
