import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
const {
  BASE_URL: base,
  ADMIN_TOKEN: owner,
  LNBITS_CORE_PATH: core,
  FOSSA_SOURCE: original
} = process.env
assert.ok(/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
const require = createRequire(core + '/package.json')
const {chromium} = require('playwright')
const zx = require('zxing-wasm/reader')
zx.setZXingModuleOverrides({
  wasmBinary: readFileSync(
    require.resolve('zxing-wasm/reader/zxing_reader.wasm')
  )
})
async function decode(image) {
  const [qr] = await zx.readBarcodesFromImageFile(
    new Blob([image], {type: 'image/png'})
  )
  assert.ok(qr?.text, 'QR unreadable')
  return qr.text
}
const browser = await chromium.launch()
try {
  for (const [width, height] of [
    [1440, 960],
    [390, 844]
  ]) {
    for (const dark of [false, true]) {
      for (const legacy of original ? [true, false] : [false]) {
        const context = await browser.newContext({
          viewport: {width, height},
          timezoneId: 'UTC'
        })
        const page = await context.newPage()
        const name =
          (legacy ? 'fossa' : 'fossaatm') +
          '-' +
          width +
          (dark ? '-dark' : '-light')
        let step = 'setup'
        const errors = []
        page.on('pageerror', e => errors.push(e.name))
        page.on('console', m => {
          if (m.type() === 'error' || /content security policy/i.test(m.text()))
            errors.push(
              m
                .text()
                .split('?')[0]
                .replace(/[a-z0-9_=-]{16,}/gi, '[redacted]')
                .slice(0, 120)
            )
        })
        page.setDefaultTimeout(18000)
        const ui = legacy
          ? page
          : page.frameLocator('iframe.wasm-extension-frame')
        const button = (name, root = ui) =>
          root.getByRole('button', {name, exact: true})
        async function shot(label, selectors) {
          await page.waitForTimeout(380)
          await page.screenshot({
            path: 'dist/' + name + '-' + label + '.png',
            fullPage: true,
            mask: selectors ? [ui.locator(selectors)] : [],
            style: legacy
              ? 'tbody td:nth-child(6), tbody td:nth-child(7) {-webkit-text-security:disc !important; color: #777 !important}'
              : undefined,
            maskColor: '#787680'
          })
        }
        try {
          await page.addInitScript(() => {
            if (window === window.top && location.protocol === 'http:')
              localStorage.setItem('lnbits.disclaimerShown', 'true')
          })
          await context.addCookies([
            {name: 'cookie_access_token', value: owner, url: base},
            {name: 'is_lnbits_user_authorized', value: 'true', url: base}
          ])
          step = 'admin'
          await page.goto(
            base + (legacy ? '/fossa/' : '/ext/fossaatm') + '?dark=' + dark
          )
          await ui.getByText('Coffee kiosk', {exact: true}).first().waitFor()
          await ui
            .locator(dark ? 'body.body--dark' : 'body.body--light')
            .waitFor()
          const privateFields = null
          await shot('admin', privateFields)
          if (!legacy && width === 1440 && !dark) {
            step = 'exports'
            for (const [i, expected] of ['devices', 'payments'].entries()) {
              await ui
                .getByRole('button', {name: 'Export to CSV'})
                .nth(i)
                .click()
              await page.getByText('Download CSV?').waitFor()
              const wait = page.waitForEvent('download')
              await button('OK', page).click()
              const file = await wait
              assert.equal(
                file.suggestedFilename(),
                'fossaatm-' + expected + '.csv'
              )
              const csv = readFileSync(await file.path(), 'utf8')
              assert.ok(
                csv.includes(
                  expected === 'devices' ? 'Coffee kiosk' : '12185'
                ) || csv.includes('12340')
              )
              assert.ok(!/U2FsdGVk|lnbc|payload|\bkey\b/.test(csv))
              await file.delete()
            }
            await button('Device String').first().click()
            await ui.getByText(/Copy the private ATM/).waitFor()
            await button('Cancel').click()
          }
          step = 'form'
          await button('New FOSSA').click()
          await ui.getByText('Wallet *', {exact: true}).waitFor()
          await shot('form', privateFields)
          if (!legacy) {
            const form = ui.locator('.q-dialog')
            await form.locator('input[type="text"]').first().fill('Test ATM')
            await form.locator('.q-select').first().click()
            await ui
              .locator('.q-item')
              .filter({hasText: /^LNbits wallet$/})
              .first()
              .click()
            await form.locator('.q-select').last().click()
            await ui
              .locator('.q-item')
              .filter({hasText: /^USD$/})
              .first()
              .click()
            await button('Create Fossa', form).click()
            await ui.getByText('Test ATM', {exact: true}).waitFor()
            step = 'edit'
            const row = ui.locator('tbody tr').filter({hasText: 'Test ATM'})
            await button('Edit FOSSA', row).click()
            await form.locator('input[type="text"]').first().fill('Renamed ATM')
            await button('Update Fossa', form).click()
            const updated = ui
              .locator('tbody tr')
              .filter({hasText: 'Renamed ATM'})
            await button('Delete FOSSA', updated).click()
            await button('OK').click()
            await updated.waitFor({state: 'hidden'})
            assert.deepEqual(errors, [])
          }
          await page.goto('about:blank')
          await context.clearCookies()
          const claim = process.env[legacy ? 'OLD_URL' : 'NEW_URL']
          const receipt = process.env[legacy ? 'OLD_PRINT' : 'NEW_PRINT']
          step = 'public'
          await page.goto(claim + '&dark=' + dark)
          await ui
            .getByText(/You can withdraw/)
            .first()
            .waitFor()
          const qr = ui.locator('.qrcode__wrapper svg').first()
          await qr.waitFor()
          await shot('claim', '.qrcode__wrapper,svg')
          if (!legacy) {
            assert.ok(
              (await decode(await qr.screenshot())).toUpperCase() ===
                new URL(claim).searchParams.get('lightning').toUpperCase()
            )
            await ui.getByRole('tab', {name: /lightning/i}).click()
            await ui.locator('textarea').first().waitFor()
          }
          step = 'receipt'
          await page.goto(receipt + (legacy ? '?' : '&') + 'dark=' + dark)
          await ui
            .getByText(/ATM receipt for/)
            .first()
            .waitFor()
          await ui.locator('svg').first().waitFor()
          await shot(
            'receipt',
            '.qrcode__wrapper,svg,tr:first-of-type td:nth-child(2)'
          )
          if (!legacy) {
            const payload = await decode(
              await ui.locator('svg.code').first().screenshot()
            )
            assert.ok(payload === claim.replace('/atm?', '/ext/fossaatm/atm?'))
            if (width === 1440 && !dark) {
              step = 'print'
              await button('Print').click()
              await page.getByText('Print QR labels (1)?').waitFor()
              await button('OK', page).click()
              const preview = page.frameLocator(
                'iframe[title="QR label print preview"]'
              )
              await preview.locator('svg').waitFor()
              const printed = await preview
                .locator('svg')
                .evaluate(node => new XMLSerializer().serializeToString(node))
              const proof = await context.newPage()
              const source =
                'data:image/svg+xml;base64,' +
                Buffer.from(printed).toString('base64')
              await proof.setContent(
                '<img width="720" height="720" src="' + source + '">'
              )
              assert.ok(
                (await decode(await proof.locator('img').screenshot())) ===
                  payload
              )
              await proof.close()
              assert.ok(
                (await preview.locator('table').innerText()).includes(
                  '12340 Sats'
                )
              )
            }
            if (width === 390 && dark) {
              step = 'withdraw'
              await page.goto(claim + '&dark=true')
              await ui.getByRole('tab', {name: /lightning/i}).click()
              await ui.locator('textarea').first().fill(process.env.INVOICE)
              await button('Withdraw').click()
              await ui.getByText(/This ATM has been used/).waitFor()
              await shot('used', 'svg')
            }
            assert.deepEqual(errors, [])
          }
          console.log('PASS', name)
        } catch (e) {
          console.warn(
            'action',
            e.message
              .split('\n')
              .slice(0, 3)
              .join(' ')
              .split('?')[0]
              .replace(/[a-z0-9_=-]{16,}/gi, '[redacted]')
              .slice(0, 180)
          )
          throw new Error(
            name + ' ' + step + ' ' + e.name + ' ' + errors.join(',')
          )
        } finally {
          await context.close()
        }
      }
    }
  }
} finally {
  await browser.close()
}
