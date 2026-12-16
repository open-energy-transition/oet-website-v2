const textTags = ['description', 'og:title', 'og:description', 'og:url', 'twitter:card']

const imageTags = ({ image, type, width, height, alt }) => [
  ['og:image', image],
  ['og:image:alt', alt],
  ['og:image:height', String(height)],
  ['og:image:type', type],
  ['og:image:width', String(width)],
  ['twitter:image', image],
  ['twitter:image:alt', alt],
]

export const shareProblems = ({ found, publicUrl, wanted, served }) => {
  const { title, canonicals, imageLinks, tags, structured } = found
  const problems = []
  const expect = (what, actual, right) => {
    const [got, expected] = [JSON.stringify(actual), JSON.stringify(right)]
    if (got !== expected) problems.push(`${what}: got ${got}, expected ${expected}`)
  }
  const all = (name) => tags.filter(([key]) => key === name).map(([, content]) => content)
  for (const name of textTags) {
    const contents = all(name)
    if (contents.length !== 1 || contents[0].trim() === '')
      problems.push(`${name}: got ${JSON.stringify(contents)}, expected one text`)
  }
  expect('canonical', canonicals, [publicUrl])
  expect('og:url', all('og:url'), [publicUrl])
  expect('og:title', all('og:title'), [title])
  expect('og:description', all('og:description'), all('description'))
  expect('picture links', imageLinks, 0)
  if (structured.some((text) => /"(image|logo|thumbnailUrl)"/.test(text)))
    problems.push('the structured data has a picture')
  const images = tags
    .filter(([name]) => /^(og|twitter):image/.test(name))
    .sort(([a], [b]) => a.localeCompare(b))
  const [image] = all('og:image')
  expect('twitter:card', all('twitter:card'), ['summary_large_image'])
  expect('image tags', images, imageTags({ ...wanted, image }))
  for (const key of ['origin', 'type', 'format', 'width', 'height', 'hash'])
    expect(`served ${key}`, served === null ? null : served[key], wanted[key])
  return problems
}
