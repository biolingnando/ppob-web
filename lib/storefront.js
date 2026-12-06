import { asc, eq } from 'drizzle-orm'
import { db } from './db'
import { categories, productGroups, products } from './db/schema'

export async function getStorefrontCatalog() {
  const [categoryRows, groupRows, productRows] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    db.select().from(productGroups).orderBy(asc(productGroups.sortOrder)),
    db.select({
      id: products.id,
      groupId: products.groupId,
      code: products.code,
      name: products.name,
      normalPrice: products.normalPrice,
      silverPrice: products.silverPrice,
      goldPrice: products.goldPrice,
      kingPrice: products.kingPrice,
      stock: products.stock,
      type: products.type,
      description: products.description,
    }).from(products).where(eq(products.isActive, true)).orderBy(asc(products.name)),
  ])

  return { categories: categoryRows, groups: groupRows, products: productRows }
}
