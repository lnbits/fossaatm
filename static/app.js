const adminView = (()=>{
const { createTextVNode: _createTextVNode, resolveComponent: _resolveComponent, withCtx: _withCtx, createVNode: _createVNode, createElementVNode: _createElementVNode, renderList: _renderList, Fragment: _Fragment, openBlock: _openBlock, createElementBlock: _createElementBlock, createCommentVNode: _createCommentVNode, toDisplayString: _toDisplayString, createBlock: _createBlock, withModifiers: _withModifiers } = Vue

const _hoisted_1 = { class: "row q-col-gutter-md" }
const _hoisted_2 = { class: "col-12 col-md-7 q-gutter-y-md" }
const _hoisted_3 = { class: "row items-center no-wrap q-mb-md" }
const _hoisted_4 = { class: "col-auto" }
const _hoisted_5 = { key: 0 }
const _hoisted_6 = ["textContent"]
const _hoisted_7 = { key: 0 }
const _hoisted_8 = ["textContent"]
const _hoisted_9 = { class: "row items-center no-wrap q-mb-md" }
const _hoisted_10 = { class: "col-auto" }
const _hoisted_11 = { key: 0 }
const _hoisted_12 = ["textContent"]
const _hoisted_13 = { key: 0 }
const _hoisted_14 = ["textContent"]
const _hoisted_15 = { class: "col-12 col-md-5 q-gutter-y-md" }
const _hoisted_16 = ["onClick"]
const _hoisted_17 = ["onClick"]
const _hoisted_18 = ["onClick"]
const _hoisted_19 = ["onClick"]
const _hoisted_20 = ["onClick"]
const _hoisted_21 = ["onClick"]
const _hoisted_22 = ["onClick"]
const _hoisted_23 = { class: "q-gutter-md" }
const _hoisted_24 = { class: "row q-mt-lg" }

return function render(_ctx, _cache) {
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_th = _resolveComponent("q-th")
  const _component_q_tr = _resolveComponent("q-tr")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_td = _resolveComponent("q-td")
  const _component_q_table = _resolveComponent("q-table")
  const _component_q_separator = _resolveComponent("q-separator")
  const _component_q_select = _resolveComponent("q-select")
  const _component_q_toggle = _resolveComponent("q-toggle")
  const _component_q_dialog = _resolveComponent("q-dialog")

  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createVNode(_component_q_btn, {
                unelevated: "",
                color: "primary",
                onClick: $event => (_ctx.formDialog.show = true)
              }, {
                default: _withCtx(() => [...(_cache[0] || (_cache[0] = [
                  _createTextVNode("New FOSSA ", -1 /* CACHED */)
                ]))]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["onClick"])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      }),
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("div", _hoisted_3, [
                _cache[2] || (_cache[2] = _createElementVNode("div", { class: "col" }, [
                  _createElementVNode("h5", { class: "text-subtitle1 q-my-none" }, "FOSSA")
                ], -1 /* CACHED */)),
                _createElementVNode("div", _hoisted_4, [
                  _createVNode(_component_q_input, {
                    borderless: "",
                    dense: "",
                    debounce: "300",
                    modelValue: _ctx.filter,
                    "onUpdate:modelValue": $event => ((_ctx.filter) = $event),
                    placeholder: "Search"
                  }, {
                    append: _withCtx(() => [
                      _createVNode(_component_q_icon, { name: "search" })
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                  _createVNode(_component_q_btn, {
                    flat: "",
                    color: "grey",
                    onClick: _ctx.exportFossaCSV
                  }, {
                    default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
                      _createTextVNode("Export to CSV", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _createVNode(_component_q_table, {
                flat: "",
                dense: "",
                rows: _ctx.fossa,
                "row-key": "id",
                columns: _ctx.fossaTable.columns,
                pagination: _ctx.fossaTable.pagination,
                "onUpdate:pagination": $event => ((_ctx.fossaTable.pagination) = $event),
                filter: _ctx.filter,
                loading: _ctx.loading
              }, {
                header: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_th, { style: {"width":"5%"} }),
                      _createVNode(_component_q_th, { style: {"width":"5%"} }),
                      _createVNode(_component_q_th, { style: {"width":"5%"} }),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_th, {
                          key: col.name,
                          props: props,
                          "auto-width": ""
                        }, {
                          default: _withCtx(() => [
                            (col.name == 'id')
                              ? (_openBlock(), _createElementBlock("div", _hoisted_5))
                              : (_openBlock(), _createElementBlock("div", {
                                  key: 1,
                                  textContent: _toDisplayString(col.label)
                                }, null, 8 /* PROPS */, _hoisted_6))
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"]))
                      }), 128 /* KEYED_FRAGMENT */)),
                      _createCommentVNode(" <q-th auto-width></q-th> ")
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                body: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_td, null, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "xs",
                            "aria-label": "Edit FOSSA",
                            onClick: $event => (_ctx.openUpdateFossa(props.row.id)),
                            icon: "edit",
                            color: "blue"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[3] || (_cache[3] = [
                                  _createTextVNode("Edit FOSSA", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */),
                      _createVNode(_component_q_td, null, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "xs",
                            "aria-label": "Delete FOSSA",
                            onClick: $event => (_ctx.deleteFossa(props.row.id)),
                            icon: "cancel",
                            color: "pink"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[4] || (_cache[4] = [
                                  _createTextVNode("Delete FOSSA", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */),
                      _createVNode(_component_q_td, null, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "xs",
                            "aria-label": "Device String",
                            onClick: $event => (_ctx.copyDeviceString(props.row.id)),
                            icon: "perm_data_setting",
                            color: "primary"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[5] || (_cache[5] = [
                                  _createTextVNode("Device String", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_td, {
                          key: col.name,
                          props: props,
                          "auto-width": ""
                        }, {
                          default: _withCtx(() => [
                            (col.name == 'id')
                              ? (_openBlock(), _createElementBlock("div", _hoisted_7))
                              : (_openBlock(), _createElementBlock("div", {
                                  key: 1,
                                  textContent: _toDisplayString(col.value)
                                }, null, 8 /* PROPS */, _hoisted_8))
                          ]),
                          _: 2 /* DYNAMIC */
                        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["rows", "columns", "pagination", "onUpdate:pagination", "filter", "loading"])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      }),
      (_ctx.atmLinks.length > 0)
        ? (_openBlock(), _createBlock(_component_q_card, { key: 0 }, {
            default: _withCtx(() => [
              _createVNode(_component_q_card_section, null, {
                default: _withCtx(() => [
                  _createElementVNode("div", _hoisted_9, [
                    _cache[7] || (_cache[7] = _createElementVNode("div", { class: "col" }, [
                      _createElementVNode("h5", { class: "text-subtitle1 q-my-none" }, "ATM Payments")
                    ], -1 /* CACHED */)),
                    _createElementVNode("div", _hoisted_10, [
                      _createVNode(_component_q_input, {
                        borderless: "",
                        dense: "",
                        debounce: "300",
                        modelValue: _ctx.filter,
                        "onUpdate:modelValue": $event => ((_ctx.filter) = $event),
                        placeholder: "Search"
                      }, {
                        append: _withCtx(() => [
                          _createVNode(_component_q_icon, { name: "search" })
                        ]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                      _createVNode(_component_q_btn, {
                        flat: "",
                        color: "grey",
                        onClick: _ctx.exportATMCSV
                      }, {
                        default: _withCtx(() => [...(_cache[6] || (_cache[6] = [
                          _createTextVNode("Export to CSV", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["onClick"])
                    ])
                  ]),
                  _createVNode(_component_q_table, {
                    flat: "",
                    dense: "",
                    rows: _ctx.atmLinks,
                    "row-key": "id",
                    columns: _ctx.atmTable.columns,
                    pagination: _ctx.atmTable.pagination,
                    "onUpdate:pagination": $event => ((_ctx.atmTable.pagination) = $event),
                    filter: _ctx.filter,
                    loading: _ctx.loading
                  }, {
                    header: _withCtx((props) => [
                      _createVNode(_component_q_tr, { props: props }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_th, { style: {"width":"5%"} }),
                          _createVNode(_component_q_th, { style: {"width":"5%"} }),
                          (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                            return (_openBlock(), _createBlock(_component_q_th, {
                              key: col.name,
                              props: props,
                              "auto-width": ""
                            }, {
                              default: _withCtx(() => [
                                (col.name == 'id')
                                  ? (_openBlock(), _createElementBlock("div", _hoisted_11))
                                  : (_openBlock(), _createElementBlock("div", {
                                      key: 1,
                                      textContent: _toDisplayString(col.label)
                                    }, null, 8 /* PROPS */, _hoisted_12))
                              ]),
                              _: 2 /* DYNAMIC */
                            }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"]))
                          }), 128 /* KEYED_FRAGMENT */)),
                          _createCommentVNode(" <q-th auto-width></q-th> ")
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                    ]),
                    body: _withCtx((props) => [
                      _createVNode(_component_q_tr, { props: props }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_td, null, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_btn, {
                                flat: "",
                                dense: "",
                                size: "xs",
                                "aria-label": "Open Claim page",
                                onClick: $event => (_ctx.openAtmLink(props.row.id)),
                                icon: "link",
                                color: "grey"
                              }, {
                                default: _withCtx(() => [
                                  _createVNode(_component_q_tooltip, null, {
                                    default: _withCtx(() => [...(_cache[8] || (_cache[8] = [
                                      _createTextVNode("Open Claim page", -1 /* CACHED */)
                                    ]))]),
                                    _: 1 /* STABLE */
                                  })
                                ]),
                                _: 1 /* STABLE */
                              }, 8 /* PROPS */, ["onClick"])
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1024 /* DYNAMIC_SLOTS */),
                          _createVNode(_component_q_td, null, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_btn, {
                                flat: "",
                                dense: "",
                                size: "xs",
                                "aria-label": "Delete ATM Claim",
                                onClick: $event => (_ctx.deleteAtmLink(props.row.id)),
                                icon: "cancel",
                                color: "pink"
                              }, {
                                default: _withCtx(() => [
                                  _createVNode(_component_q_tooltip, null, {
                                    default: _withCtx(() => [...(_cache[9] || (_cache[9] = [
                                      _createTextVNode("Delete ATM Claim", -1 /* CACHED */)
                                    ]))]),
                                    _: 1 /* STABLE */
                                  })
                                ]),
                                _: 1 /* STABLE */
                              }, 8 /* PROPS */, ["onClick"])
                            ]),
                            _: 2 /* DYNAMIC */
                          }, 1024 /* DYNAMIC_SLOTS */),
                          (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                            return (_openBlock(), _createBlock(_component_q_td, {
                              key: col.name,
                              props: props,
                              "auto-width": ""
                            }, {
                              default: _withCtx(() => [
                                (col.name == 'id')
                                  ? (_openBlock(), _createElementBlock("div", _hoisted_13))
                                  : (_openBlock(), _createElementBlock("div", {
                                      key: 1,
                                      textContent: _toDisplayString(col.value)
                                    }, null, 8 /* PROPS */, _hoisted_14))
                              ]),
                              _: 2 /* DYNAMIC */
                            }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"]))
                          }), 128 /* KEYED_FRAGMENT */))
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                    ]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["rows", "columns", "pagination", "onUpdate:pagination", "filter", "loading"])
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          }))
        : _createCommentVNode("v-if", true)
    ]),
    _createElementVNode("div", _hoisted_15, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [...(_cache[10] || (_cache[10] = [
              _createElementVNode("h6", { class: "text-subtitle1 q-my-none" }, " LNbits FOSSA ATM Extension (0.4) ", -1 /* CACHED */)
            ]))]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_separator),
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("p", null, [
                _cache[15] || (_cache[15] = _createTextVNode(" For LNURL based Points of Sale, ATMs, and relay services.", -1 /* CACHED */)),
                _cache[16] || (_cache[16] = _createElementVNode("br", null, null, -1 /* CACHED */)),
                _cache[17] || (_cache[17] = _createTextVNode(" LNPoS: ", -1 /* CACHED */)),
                _createElementVNode("a", {
                  class: "text-secondary",
                  onClick: _withModifiers($event => (_ctx.open($event.currentTarget.href)), ["prevent"]),
                  href: "https://lnbits.github.io/lnpos"
                }, " https://lnbits.github.io/lnpos", 8 /* PROPS */, _hoisted_16),
                _cache[18] || (_cache[18] = _createElementVNode("br", null, null, -1 /* CACHED */)),
                _cache[19] || (_cache[19] = _createTextVNode(" bitcoinSwitch: ", -1 /* CACHED */)),
                _createElementVNode("a", {
                  onClick: _withModifiers($event => (_ctx.open($event.currentTarget.href)), ["prevent"]),
                  class: "text-secondary",
                  href: "https://github.com/lnbits/bitcoinSwitch"
                }, " https://github.com/lnbits/bitcoinSwitch", 8 /* PROPS */, _hoisted_17),
                _cache[20] || (_cache[20] = _createElementVNode("br", null, null, -1 /* CACHED */)),
                _cache[21] || (_cache[21] = _createTextVNode(" FOSSA: ", -1 /* CACHED */)),
                _createElementVNode("a", {
                  class: "text-secondary",
                  onClick: _withModifiers($event => (_ctx.open($event.currentTarget.href)), ["prevent"]),
                  href: "https://github.com/lnbits/fossa"
                }, " https://github.com/lnbits/fossa", 8 /* PROPS */, _hoisted_18),
                _cache[22] || (_cache[22] = _createElementVNode("br", null, null, -1 /* CACHED */)),
                _createElementVNode("small", null, [
                  _cache[11] || (_cache[11] = _createTextVNode(" Created by, ", -1 /* CACHED */)),
                  _createElementVNode("a", {
                    class: "text-secondary",
                    onClick: _withModifiers($event => (_ctx.open($event.currentTarget.href)), ["prevent"]),
                    href: "https://github.com/benarc"
                  }, "Ben Arc", 8 /* PROPS */, _hoisted_19),
                  _cache[12] || (_cache[12] = _createTextVNode(", ", -1 /* CACHED */)),
                  _createElementVNode("a", {
                    class: "text-secondary",
                    onClick: _withModifiers($event => (_ctx.open($event.currentTarget.href)), ["prevent"]),
                    href: "https://github.com/blackcoffeexbt"
                  }, "BC", 8 /* PROPS */, _hoisted_20),
                  _cache[13] || (_cache[13] = _createTextVNode(", ", -1 /* CACHED */)),
                  _createElementVNode("a", {
                    class: "text-secondary",
                    onClick: _withModifiers($event => (_ctx.open($event.currentTarget.href)), ["prevent"]),
                    href: "https://github.com/motorina0"
                  }, "Vlad Stan", 8 /* PROPS */, _hoisted_21),
                  _cache[14] || (_cache[14] = _createTextVNode(", ", -1 /* CACHED */)),
                  _createElementVNode("a", {
                    class: "text-secondary",
                    onClick: _withModifiers($event => (_ctx.open($event.currentTarget.href)), ["prevent"]),
                    href: "https://github.com/dni"
                  }, "dni", 8 /* PROPS */, _hoisted_22)
                ])
              ])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.formDialog.show,
      "onUpdate:modelValue": $event => ((_ctx.formDialog.show) = $event),
      onHide: _ctx.closeFormDialog
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "q-pa-lg q-pt-xl lnbits__dialog-card" }, {
          default: _withCtx(() => [
            _createElementVNode("div", _hoisted_23, [
              _createVNode(_component_q_input, {
                filled: "",
                dense: "",
                modelValue: _ctx.formDialog.data.title,
                "onUpdate:modelValue": $event => ((_ctx.formDialog.data.title) = $event),
                modelModifiers: { trim: true },
                type: "text",
                label: "Title"
              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
              _createVNode(_component_q_select, {
                filled: "",
                dense: "",
                "emit-value": "",
                "map-options": "",
                modelValue: _ctx.formDialog.data.wallet,
                "onUpdate:modelValue": $event => ((_ctx.formDialog.data.wallet) = $event),
                options: _ctx.wallets,
                label: "Wallet *"
              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
              _createVNode(_component_q_select, {
                filled: "",
                dense: "",
                modelValue: _ctx.formDialog.data.currency,
                "onUpdate:modelValue": $event => ((_ctx.formDialog.data.currency) = $event),
                type: "text",
                label: "Fiat currency for fossa",
                options: _ctx.currency
              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
              _createVNode(_component_q_input, {
                filled: "",
                dense: "",
                modelValue: _ctx.formDialog.data.profit,
                "onUpdate:modelValue": $event => ((_ctx.formDialog.data.profit) = $event),
                modelModifiers: { number: true },
                min: "0",
                step: "0.01",
                type: "number",
                max: "90",
                label: "Profit margin (% added to invoices/deducted from faucets)"
              }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
              _createVNode(_component_q_toggle, {
                label: "On-chain/Liquid support unavailable",
                "model-value": false,
                disable: ""
              }),
              _cache[26] || (_cache[26] = _createElementVNode("div", { class: "text-caption text-grey" }, " Disabled while a replacement swap provider is integrated. ", -1 /* CACHED */)),
              _createElementVNode("div", _hoisted_24, [
                (_ctx.formDialog.data.id)
                  ? (_openBlock(), _createBlock(_component_q_btn, {
                      key: 0,
                      unelevated: "",
                      color: "primary",
                      disable:  _ctx.formDialog.data.title == '',
                      onClick: _ctx.sendFormData
                    }, {
                      default: _withCtx(() => [...(_cache[23] || (_cache[23] = [
                        _createTextVNode("Update Fossa", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["disable", "onClick"]))
                  : (_openBlock(), _createBlock(_component_q_btn, {
                      key: 1,
                      unelevated: "",
                      color: "primary",
                      disable: _ctx.formDialog.data.title == '',
                      onClick: _ctx.sendFormData
                    }, {
                      default: _withCtx(() => [...(_cache[24] || (_cache[24] = [
                        _createTextVNode("Create Fossa", -1 /* CACHED */)
                      ]))]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["disable", "onClick"])),
                _createVNode(_component_q_btn, {
                  onClick: _ctx.cancelFormDialog,
                  flat: "",
                  color: "grey",
                  class: "q-ml-auto"
                }, {
                  default: _withCtx(() => [...(_cache[25] || (_cache[25] = [
                    _createTextVNode("Cancel", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["onClick"])
              ])
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "onHide"])
  ]))
}
})()
const publicView = (()=>{
const { toDisplayString: _toDisplayString, createTextVNode: _createTextVNode, resolveComponent: _resolveComponent, withCtx: _withCtx, createVNode: _createVNode, openBlock: _openBlock, createElementBlock: _createElementBlock, createCommentVNode: _createCommentVNode, createElementVNode: _createElementVNode, renderList: _renderList, Fragment: _Fragment, createBlock: _createBlock } = Vue

const _hoisted_1 = {
  key: 0,
  class: "q-pa-lg"
}
const _hoisted_2 = {
  key: 1,
  class: "text-center q-pa-lg"
}
const _hoisted_3 = {
  key: 2,
  class: "paper text-center"
}
const _hoisted_4 = {
  key: 3,
  class: "row q-col-gutter-md justify-center"
}
const _hoisted_5 = { class: "col-12 col-sm-6 col-md-5 col-lg-4" }
const _hoisted_6 = { class: "text-center" }
const _hoisted_7 = { class: "row q-mt-lg q-gutter-sm" }
const _hoisted_8 = { class: "q-gutter-md" }
const _hoisted_9 = { class: "row q-mt-lg" }
const _hoisted_10 = { class: "col-12 col-sm-6 col-md-5 col-lg-4 q-gutter-y-md" }
const _hoisted_11 = {
  key: 1,
  class: "text-h4 q-mb-xs"
}
const _hoisted_12 = { class: "text-h5" }

return function render(_ctx, _cache) {
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_spinner = _resolveComponent("q-spinner")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_atm_code = _resolveComponent("atm-code")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_center = _resolveComponent("center")
  const _component_q_tab = _resolveComponent("q-tab")
  const _component_q_tabs = _resolveComponent("q-tabs")
  const _component_q_separator = _resolveComponent("q-separator")
  const _component_q_tab_panel = _resolveComponent("q-tab-panel")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_tab_panels = _resolveComponent("q-tab-panels")
  const _component_strike = _resolveComponent("strike")

  return (_ctx.error)
    ? (_openBlock(), _createElementBlock("div", _hoisted_1, [
        _createVNode(_component_q_card, { class: "q-pa-lg" }, {
          default: _withCtx(() => [
            _createTextVNode(_toDisplayString(_ctx.error), 1 /* TEXT */)
          ]),
          _: 1 /* STABLE */
        })
      ]))
    : (!_ctx.data)
      ? (_openBlock(), _createElementBlock("div", _hoisted_2, [
          _createVNode(_component_q_spinner, { size: "xl" })
        ]))
      : (_ctx.payment_id)
        ? (_openBlock(), _createElementBlock("div", _hoisted_3, [
            _createVNode(_component_q_btn, {
              flat: "",
              dense: "",
              class: "float-right",
              color: "primary",
              icon: "print",
              "aria-label": "Print",
              onClick: _ctx.printReceipt
            }, {
              default: _withCtx(() => [
                _createVNode(_component_q_tooltip, null, {
                  default: _withCtx(() => [...(_cache[0] || (_cache[0] = [
                    _createTextVNode("Print receipt", -1 /* CACHED */)
                  ]))]),
                  _: 1 /* STABLE */
                })
              ]),
              _: 1 /* STABLE */
            }, 8 /* PROPS */, ["onClick"]),
            _createElementVNode("h4", null, "ATM receipt for \"" + _toDisplayString(_ctx.data.title) + "\"", 1 /* TEXT */),
            _createElementVNode("table", null, [
              _createElementVNode("tbody", null, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.rows, (row) => {
                  return (_openBlock(), _createElementBlock("tr", {
                    key: row[0]
                  }, [
                    _createElementVNode("td", null, [
                      _createElementVNode("b", null, _toDisplayString(row[0]), 1 /* TEXT */)
                    ]),
                    _createElementVNode("td", null, _toDisplayString(row[1]), 1 /* TEXT */)
                  ]))
                }), 128 /* KEYED_FRAGMENT */))
              ])
            ]),
            _cache[1] || (_cache[1] = _createElementVNode("div", { class: "q-mt-lg" }, "Scan to open the claim page", -1 /* CACHED */)),
            _createVNode(_component_atm_code, {
              value: _ctx.claimUrl,
              onCopy: $event => (_ctx.copyText(_ctx.claimUrl))
            }, null, 8 /* PROPS */, ["value", "onCopy"])
          ]))
        : (_openBlock(), _createElementBlock("div", _hoisted_4, [
            _createElementVNode("div", _hoisted_5, [
              (_ctx.used)
                ? (_openBlock(), _createBlock(_component_q_card, {
                    key: 0,
                    class: "q-pa-lg"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_center, null, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_icon, {
                            name: "check",
                            color: "grey",
                            size: "20em"
                          }),
                          _createVNode(_component_q_card_section, { class: "text-h6" }, {
                            default: _withCtx(() => [
                              _createTextVNode(_toDisplayString(_ctx.status), 1 /* TEXT */)
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }))
                : (_openBlock(), _createBlock(_component_q_card, {
                    key: 1,
                    class: "q-pa-lg"
                  }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_card_section, { class: "q-pa-none" }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_tabs, {
                            modelValue: _ctx.tab,
                            "onUpdate:modelValue": $event => ((_ctx.tab) = $event),
                            "active-color": "primary",
                            align: "justify"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tab, {
                                name: "lnurl",
                                label: "lnurl",
                                onUpdate: val => _ctx.tab = val.name
                              }, null, 8 /* PROPS */, ["onUpdate"]),
                              _createVNode(_component_q_tab, {
                                name: "ln",
                                label: "lightning",
                                onUpdate: val => _ctx.tab = val.name
                              }, null, 8 /* PROPS */, ["onUpdate"]),
                              _createVNode(_component_q_tab, {
                                disable: !_ctx.boltz || _ctx.amount_sat < 50000,
                                name: "onchain",
                                label: "onchain",
                                onUpdate: val => _ctx.tab = val.name
                              }, {
                                default: _withCtx(() => [
                                  (_ctx.boltz && _ctx.amount_sat < 50000)
                                    ? (_openBlock(), _createBlock(_component_q_tooltip, { key: 0 }, {
                                        default: _withCtx(() => [...(_cache[2] || (_cache[2] = [
                                          _createTextVNode("Amount is too small to send over onchain, needs to be 50000+ sats", -1 /* CACHED */)
                                        ]))]),
                                        _: 1 /* STABLE */
                                      }))
                                    : _createCommentVNode("v-if", true),
                                  (!_ctx.boltz)
                                    ? (_openBlock(), _createBlock(_component_q_tooltip, { key: 1 }, {
                                        default: _withCtx(() => [...(_cache[3] || (_cache[3] = [
                                          _createTextVNode("On-chain payouts are currently unavailable", -1 /* CACHED */)
                                        ]))]),
                                        _: 1 /* STABLE */
                                      }))
                                    : _createCommentVNode("v-if", true)
                                ]),
                                _: 1 /* STABLE */
                              }, 8 /* PROPS */, ["disable", "onUpdate"]),
                              _createVNode(_component_q_tab, {
                                disable: !_ctx.boltz || _ctx.amount_sat < 300,
                                name: "liquid",
                                label: "liquid",
                                onUpdate: val => _ctx.tab = val.name
                              }, {
                                default: _withCtx(() => [
                                  (_ctx.boltz && _ctx.amount_sat < 300)
                                    ? (_openBlock(), _createBlock(_component_q_tooltip, { key: 0 }, {
                                        default: _withCtx(() => [...(_cache[4] || (_cache[4] = [
                                          _createTextVNode("Amount is too small to send over liquid, needs to be 300+ sats", -1 /* CACHED */)
                                        ]))]),
                                        _: 1 /* STABLE */
                                      }))
                                    : _createCommentVNode("v-if", true),
                                  (!_ctx.boltz)
                                    ? (_openBlock(), _createBlock(_component_q_tooltip, { key: 1 }, {
                                        default: _withCtx(() => [...(_cache[5] || (_cache[5] = [
                                          _createTextVNode("Liquid payouts are currently unavailable", -1 /* CACHED */)
                                        ]))]),
                                        _: 1 /* STABLE */
                                      }))
                                    : _createCommentVNode("v-if", true)
                                ]),
                                _: 1 /* STABLE */
                              }, 8 /* PROPS */, ["disable", "onUpdate"])
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                          _createVNode(_component_q_separator),
                          _createVNode(_component_q_tab_panels, {
                            modelValue: _ctx.tab,
                            "onUpdate:modelValue": $event => ((_ctx.tab) = $event)
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tab_panel, { name: "lnurl" }, {
                                default: _withCtx(() => [
                                  _cache[7] || (_cache[7] = _createElementVNode("div", { class: "text-h8" }, "LNURL withdraw", -1 /* CACHED */)),
                                  _createElementVNode("div", _hoisted_6, [
                                    _createVNode(_component_atm_code, {
                                      value: _ctx.lnurl,
                                      onCopy: $event => (_ctx.copyText(_ctx.lnurl))
                                    }, null, 8 /* PROPS */, ["value", "onCopy"])
                                  ]),
                                  _createElementVNode("div", _hoisted_7, [
                                    _createVNode(_component_q_btn, {
                                      outline: "",
                                      color: "grey",
                                      onClick: $event => (_ctx.copyText(_ctx.lnurl, 'LNURL copied to clipboard!'))
                                    }, {
                                      default: _withCtx(() => [...(_cache[6] || (_cache[6] = [
                                        _createTextVNode("Copy LNURL ", -1 /* CACHED */)
                                      ]))]),
                                      _: 1 /* STABLE */
                                    }, 8 /* PROPS */, ["onClick"])
                                  ])
                                ]),
                                _: 1 /* STABLE */
                              }),
                              _createVNode(_component_q_tab_panel, { name: "ln" }, {
                                default: _withCtx(() => [
                                  _cache[8] || (_cache[8] = _createElementVNode("div", { class: "text-h8" }, "Lightning / LNaddress / LNURL-pay", -1 /* CACHED */)),
                                  _createElementVNode("div", _hoisted_8, [
                                    _createVNode(_component_q_input, {
                                      filled: "",
                                      dense: "",
                                      modelValue: _ctx.ln,
                                      "onUpdate:modelValue": $event => ((_ctx.ln) = $event),
                                      modelModifiers: { trim: true },
                                      type: "textarea",
                                      label: 'Paste an LNaddress or LNURL-pay',
                                      ref: "textArea"
                                    }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                                    _createElementVNode("div", _hoisted_9, [
                                      _createVNode(_component_q_btn, {
                                        unelevated: "",
                                        color: "primary",
                                        disable: _ctx.ln == '',
                                        onClick: _ctx.sendLNaddress,
                                        label: "Withdraw",
                                        loading: _ctx.sending
                                      }, null, 8 /* PROPS */, ["disable", "onClick", "loading"])
                                    ])
                                  ])
                                ]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                        ]),
                        _: 1 /* STABLE */
                      })
                    ]),
                    _: 1 /* STABLE */
                  }))
            ]),
            _createElementVNode("div", _hoisted_10, [
              _createVNode(_component_q_card, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_card_section, null, {
                    default: _withCtx(() => [
                      (_ctx.used)
                        ? (_openBlock(), _createBlock(_component_strike, {
                            key: 0,
                            class: "text-h4 q-mb-xs"
                          }, {
                            default: _withCtx(() => [...(_cache[9] || (_cache[9] = [
                              _createTextVNode("You can withdraw: ", -1 /* CACHED */)
                            ]))]),
                            _: 1 /* STABLE */
                          }))
                        : (_openBlock(), _createElementBlock("h1", _hoisted_11, "You can withdraw:")),
                      _createElementVNode("h3", _hoisted_12, [
                        _createTextVNode(_toDisplayString(_ctx.amount_sat) + " SATS/BTC ", 1 /* TEXT */),
                        _cache[10] || (_cache[10] = _createElementVNode("br", null, null, -1 /* CACHED */)),
                        _createTextVNode(" " + _toDisplayString((_ctx.amount_sat / 100000000).toFixed(8)) + " BTC ", 1 /* TEXT */)
                      ])
                    ]),
                    _: 1 /* STABLE */
                  }),
                  _createVNode(_component_q_card_section, { class: "q-pt-lg q-pb-xl" }, {
                    default: _withCtx(() => [
                      (_ctx.recentpay)
                        ? (_openBlock(), _createBlock(_component_q_btn, {
                            key: 0,
                            label: "View receipt",
                            color: "primary",
                            unelevated: "",
                            onClick: _ctx.receipt
                          }, null, 8 /* PROPS */, ["onClick"]))
                        : _createCommentVNode("v-if", true)
                    ]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              })
            ])
          ]))
}
})()
const codeView = (()=>{
const { resolveComponent: _resolveComponent, createVNode: _createVNode, createElementVNode: _createElementVNode, openBlock: _openBlock, createBlock: _createBlock, createCommentVNode: _createCommentVNode, createTextVNode: _createTextVNode, resolveDirective: _resolveDirective, withCtx: _withCtx, withDirectives: _withDirectives, createElementBlock: _createElementBlock } = Vue

const _hoisted_1 = { class: "qrcode__outer" }
const _hoisted_2 = { class: "qrcode__wrapper" }
const _hoisted_3 = { class: "qrcode__buttons row q-gutter-x-sm items-center justify-end" }
const _hoisted_4 = ["src"]

return function render(_ctx, _cache) {
  const _component_qrcode_vue = _resolveComponent("qrcode-vue")
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _createVNode(_component_qrcode_vue, {
        "render-as": "svg",
        value: _ctx.value,
        size: 450,
        margin: 4,
        level: "Q",
        class: "rounded-borders code",
        onClick: $event => (_ctx.$emit('copy'))
      }, null, 8 /* PROPS */, ["value", "onClick"]),
      _cache[0] || (_cache[0] = _createElementVNode("img", {
        class: "qrcode__image",
        src: "/ext-assets/fossaatm/assets/qr-logo.png",
        alt: ""
      }, null, -1 /* CACHED */))
    ]),
    _createElementVNode("div", _hoisted_3, [
      (_ctx.nfc)
        ? (_openBlock(), _createBlock(_component_q_btn, {
            key: 0,
            flat: "",
            dense: "",
            class: "text-grey",
            icon: "nfc",
            "aria-label": "Write NFC tag",
            onClick: _ctx.writeTag
          }, null, 8 /* PROPS */, ["onClick"]))
        : _createCommentVNode("v-if", true),
      _createVNode(_component_q_btn, {
        flat: "",
        dense: "",
        class: "text-grey",
        icon: "print",
        "aria-label": "Print QR",
        onClick: _ctx.printCode
      }, null, 8 /* PROPS */, ["onClick"]),
      _createVNode(_component_q_btn, {
        flat: "",
        dense: "",
        class: "text-grey",
        icon: "download",
        "aria-label": "Save SVG",
        onClick: _ctx.saveImage
      }, null, 8 /* PROPS */, ["onClick"]),
      _createVNode(_component_q_btn, {
        flat: "",
        dense: "",
        class: "text-grey",
        icon: "content_copy",
        "aria-label": "Copy QR",
        onClick: $event => (_ctx.$emit('copy'))
      }, null, 8 /* PROPS */, ["onClick"])
    ]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.preview,
      "onUpdate:modelValue": $event => ((_ctx.preview) = $event)
    }, {
      default: _withCtx(() => [
        _createVNode(_component_q_card, { class: "q-pa-md" }, {
          default: _withCtx(() => [
            _cache[2] || (_cache[2] = _createElementVNode("p", null, "Right-click or long-press the image to save the SVG.", -1 /* CACHED */)),
            _createElementVNode("img", {
              class: "code",
              src: _ctx.image,
              alt: "Claim QR"
            }, null, 8 /* PROPS */, _hoisted_4),
            _withDirectives((_openBlock(), _createBlock(_component_q_btn, { flat: "" }, {
              default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
                _createTextVNode("Close", -1 /* CACHED */)
              ]))]),
              _: 1 /* STABLE */
            })), [
              [_directive_close_popup]
            ])
          ]),
          _: 1 /* STABLE */
        })
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
  ]))
}
})()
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
