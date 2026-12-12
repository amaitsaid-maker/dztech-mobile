// Palette taken from the web app's styles.css so both clients look like one brand
export const colors = {
  ink: '#182232',
  inkSoft: '#2b3b51',
  orange: '#f47745',
  orangeSoft: '#f7e7dc',
  orangeDark: '#d96d3c',
  cream: '#f4efe7',
  paper: '#fffdfa',
  bg: '#fbfaf7',
  line: '#e9e5de',
  muted: '#7e8490',
  faint: '#a0a1a4',
  star: '#d99143',
  danger: '#d75d48',
  white: '#ffffff'
}

export const money = amount => `${Number(amount).toLocaleString('fr-DZ')} DA`
