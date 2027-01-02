import PropTypes from 'prop-types'
import { createElement as h, useId, useRef, useState } from 'react'

import Label from '../label.js'

const TokenCreated = ({ secret, closeModal }) => {
  const secretId = useId()
  const input = useRef(null)
  const [copyStatus, setCopyStatus] = useState('')

  const copy = async () => {
    try {
      if (navigator.clipboard == null) {
        input.current.select()

        if (!document.execCommand('copy')) throw new Error('Copy unavailable')
      } else {
        await navigator.clipboard.writeText(secret)
      }

      setCopyStatus('Token copied.')
    } catch {
      input.current?.select()
      setCopyStatus('Copy the selected token manually.')
    }
  }

  return h(
    'div',
    { className: 'card' },
    h(
      'div',
      { className: 'card__inner' },
      h(Label, { htmlFor: secretId }, 'Token'),
      h('input', { id: secretId, ref: input, className: 'input', type: 'text', value: secret, readOnly: true }),
      h('p', {}, 'Copy this token now. Ackee only shows it once.'),
      copyStatus !== '' && h('p', { role: 'status' }, copyStatus),
    ),
    h(
      'div',
      { className: 'card__footer' },
      h('button', { type: 'button', className: 'card__button link', onClick: closeModal }, 'Close'),
      h('div', { className: 'card__separator' }),
      h(
        'button',
        { type: 'button', className: 'card__button card__button--primary link color-white', onClick: copy },
        'Copy token',
      ),
    ),
  )
}

TokenCreated.propTypes = {
  secret: PropTypes.string.isRequired,
  closeModal: PropTypes.func.isRequired,
}

export default TokenCreated
