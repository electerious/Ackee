import { createElement as h } from 'react'

const copyField = ({ currentTarget }) => {
  currentTarget.select()
  document.execCommand('copy')
}

const renderCopyableField = (tag, { copyOnFocus, ...props }) => {
  return copyOnFocus === true
    ? h('div', { className: 'inputMessage', title: 'Copied to clipboard' }, h(tag, { ...props, onFocus: copyField }))
    : h(tag, props)
}

export default renderCopyableField
