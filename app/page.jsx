import Storefront from '../components/storefront'
import { getStorefrontCatalog } from '../lib/storefront'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const catalog = await getStorefrontCatalog()
  return <Storefront catalog={catalog} />
}
