import { Link } from 'react-router-dom'

export default function Button({ to, href, variant = 'primary', children, className = '', ...props }) {
  const classes = `button ${variant === 'outline' ? 'button--outline' : ''} ${variant === 'light' ? 'button--light' : ''} ${className}`.trim()
  const content = children

  if (to) {
    if (typeof to === 'string' && /^(https?:|\/\/|mailto:|tel:)/i.test(to)) {
      return (
        <a className={classes} href={to} target="_blank" rel="noopener noreferrer" {...props}>
          {content}
        </a>
      )
    }
    return <Link className={classes} to={to} {...props}>{content}</Link>
  }
  if (href) return <a className={classes} href={href} {...props}>{content}</a>
  return <button className={classes} {...props}>{content}</button>
}
