import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const variants = {
  solid: 'bg-ink text-paper border border-ink hover:bg-coal',
  white: 'bg-paper text-ink border border-paper hover:bg-cream',
  outline: 'border-linelight bg-transparent text-ink hover:border-ink',
  outlineWhite: 'border-linedark bg-transparent text-paper hover:border-paper',
  ghostLight: 'text-ink hover:bg-ink/5',
  ghostDark: 'text-paper hover:bg-paper/10',
}

export default function Button({ to, href, variant = 'solid', size = 'md', className = '', children, ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-tight transition-colors duration-200 select-none cursor-pointer disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap'
  const sizes = { sm: 'px-4 py-2 text-sm', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3.5 text-base' }
  const classes = `${base} ${sizes[size]} ${variants[variant]} ${className}`
  const mp = { whileHover: { scale: 1.03 }, whileTap: { scale: 0.97 } }

  if (to) return <motion.span {...mp} className="inline-flex"><Link to={to} className={classes} {...props}>{children}</Link></motion.span>
  if (href) return <motion.a {...mp} href={href} className={`inline-flex ${classes}`} {...props}>{children}</motion.a>
  return <motion.button {...mp} className={classes} {...props}>{children}</motion.button>
}
