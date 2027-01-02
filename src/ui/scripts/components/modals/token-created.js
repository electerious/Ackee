import PropTypes from 'prop-types'
import { createElement as h, useId } from 'react'

import Input from '../input.js'
import Label from '../label.js'
import Tooltip from '../tooltip.js'

const TokenCreated = ({ secret, closeModal }) => {
  const secretId = useId()

  return h(
    'div',
    { className: 'card' },
    h(
      'div',
      { className: 'card__inner' },
      h(
        'div',
        { className: 'card__group' },
        h(Label, { spacing: false, htmlFor: secretId }, 'Token'),
        h(Tooltip, { label: 'About the token secret' }, 'Copy this token now. Ackee only shows it once.'),
      ),
      h(Input, {
        type: 'text',
        id: secretId,
        readOnly: true,
        placeholder: 'Token',
        value: secret,
        copyOnFocus: true,
      }),
    ),
    h(
      'div',
      { className: 'card__footer' },
      h('button', { type: 'button', className: 'card__button link', onClick: closeModal }, 'Close'),
    ),
  )
}

TokenCreated.propTypes = {
  secret: PropTypes.string.isRequired,
  closeModal: PropTypes.func.isRequired,
}

export default TokenCreated
