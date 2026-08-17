import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { randomBytes } from 'node:crypto'

const prisma = new PrismaClient()

function createRng(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let x = t
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

function pickOne<T>(items: T[], rand: () => number) {
  return items[Math.floor(rand() * items.length)]!
}

function pad(num: number, size: number) {
  return String(num).padStart(size, '0')
}

async function readPublicImageUrls(publicSubdir: string) {
  const absDir = path.join(process.cwd(), 'public', publicSubdir)
  try {
    const files = await readdir(absDir)
    return files
      .filter((f) => /\.(png|jpe?g|webp|gif|avif)$/i.test(f))
      .sort()
      .map((f) => `/${publicSubdir}/${f}`)
  } catch {
    return []
  }
}

async function main() {
  console.log('🌱 Seeding Le Cadran database...')

  // ── Admin user ───────────────────────────────────────────────────────
  // Le mot de passe admin n'est plus fixé en dur : il vient de variables
  // d'environnement, ou est généré aléatoirement (et affiché une seule fois
  // dans les logs du seed) si elles ne sont pas fournies. Ça évite qu'un
  // mot de passe admin connu se retrouve publiquement dans le dépôt.
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@lecadran.cm'
  const adminPlainPassword = process.env.SEED_ADMIN_PASSWORD || randomBytes(12).toString('base64url')
  const adminPassword = await bcrypt.hash(adminPlainPassword, 12)
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: 'Admin Le Cadran',
      password: adminPassword,
      role: 'ADMIN',
    },
    create: {
      email: adminEmail,
      name: 'Admin Le Cadran',
      password: adminPassword,
      role: 'ADMIN',
    },
  })
  console.log('✓ Admin user:', admin.email)
  if (!process.env.SEED_ADMIN_PASSWORD) {
    console.log('⚠ Aucun SEED_ADMIN_PASSWORD fourni — mot de passe généré (à noter, ne sera pas réaffiché) :', adminPlainPassword)
  }

  const watchImages = await readPublicImageUrls('images/Montres')
  const montresCategoryImage = watchImages[0] ?? null

  // ── Categories ───────────────────────────────────────────────────────
  type CategorySeedNode = {
    name: string
    slug: string
    description?: string
    image?: string | null
    order?: number
    children?: CategorySeedNode[]
  }

  const categoryTree: CategorySeedNode[] = [
    {
      name: 'Montres',
      slug: 'montres',
      description: 'Montres pour hommes, femmes et enfants',
      image: montresCategoryImage,
      order: 10,
      children: [
        {
          name: 'Montres Homme',
          slug: 'montres-homme',
          order: 10,
          children: [
            { name: 'Montres à quartz', slug: 'montres-homme-quartz', order: 10 },
            { name: 'Montres automatiques', slug: 'montres-homme-automatiques', order: 20 },
            { name: 'Montres connectées', slug: 'montres-homme-connectees', order: 30 },
          ],
        },
        {
          name: 'Montres Femme',
          slug: 'montres-femme',
          order: 20,
          children: [
            { name: 'Montres classiques', slug: 'montres-femme-classiques', order: 10 },
            { name: 'Montres bijoux', slug: 'montres-femme-bijoux', order: 20 },
          ],
        },
        { name: 'Montres Enfant', slug: 'montres-enfant', order: 30 },
      ],
    },
    {
      name: 'Bijoux',
      slug: 'bijoux',
      description: 'Bijoux, chaînes, bagues, boucles et bracelets',
      order: 20,
      children: [
        {
          name: 'Colliers & Pendentifs',
          slug: 'bijoux-colliers-pendentifs',
          order: 10,
          children: [
            { name: 'Colliers or', slug: 'bijoux-colliers-or', order: 10 },
            { name: 'Colliers argent', slug: 'bijoux-colliers-argent', order: 20 },
          ],
        },
        {
          name: 'Bagues',
          slug: 'bijoux-bagues',
          order: 20,
          children: [
            { name: 'Bagues de fiançailles', slug: 'bijoux-bagues-fiancailles', order: 10 },
            { name: 'Alliances', slug: 'bijoux-alliances', order: 20 },
            { name: 'Bagues de cocktail', slug: 'bijoux-bagues-cocktail', order: 30 },
          ],
        },
        {
          name: "Boucles d'oreilles",
          slug: 'bijoux-boucles-oreilles',
          order: 30,
          children: [
            { name: 'Puces', slug: 'bijoux-boucles-puces', order: 10 },
            { name: 'Créoles', slug: 'bijoux-boucles-creoles', order: 20 },
            { name: 'Pendantes', slug: 'bijoux-boucles-pendantes', order: 30 },
          ],
        },
        {
          name: 'Bracelets',
          slug: 'bijoux-bracelets',
          order: 40,
          children: [
            { name: 'Bracelets joncs', slug: 'bijoux-bracelets-joncs', order: 10 },
            { name: 'Bracelets chaîne', slug: 'bijoux-bracelets-chaine', order: 20 },
            { name: 'Bracelets manchette', slug: 'bijoux-bracelets-manchette', order: 30 },
          ],
        },
      ],
    },
    {
      name: 'Accessoires',
      slug: 'accessoires',
      description: 'Accessoires, bracelets de montre, coffrets et entretien',
      order: 30,
      children: [
        {
          name: 'Bracelets de montre',
          slug: 'accessoires-bracelets-de-montre',
          order: 10,
          children: [
            { name: 'Bracelets cuir', slug: 'accessoires-bracelets-cuir', order: 10 },
            { name: 'Bracelets métal', slug: 'accessoires-bracelets-metal', order: 20 },
            { name: 'Bracelets caoutchouc', slug: 'accessoires-bracelets-caoutchouc', order: 30 },
          ],
        },
        { name: 'Coffrets & Écrins', slug: 'accessoires-coffrets-ecrins', order: 20 },
        { name: 'Outils & Entretien', slug: 'accessoires-outils-entretien', order: 30 },
      ],
    },
  ]

  const categoryIdBySlug = new Map<string, string>()
  const categoryNameBySlug = new Map<string, string>()

  const upsertCategoryTree = async (nodes: CategorySeedNode[], parentId: string | null) => {
    for (const node of nodes) {
      const cat = await prisma.category.upsert({
        where: { slug: node.slug },
        update: {
          name: node.name,
          description: node.description === undefined ? undefined : node.description ?? null,
          order: node.order === undefined ? undefined : node.order,
          parentId,
          ...(node.image ? { image: node.image } : {}),
        },
        create: {
          name: node.name,
          slug: node.slug,
          description: node.description ?? null,
          image: node.image ?? null,
          order: node.order ?? 0,
          parentId,
        },
      })

      categoryIdBySlug.set(cat.slug, cat.id)
      categoryNameBySlug.set(cat.slug, cat.name)

      if (node.children?.length) {
        await upsertCategoryTree(node.children, cat.id)
      }
    }
  }

  await upsertCategoryTree(categoryTree, null)

  const catMontresId = categoryIdBySlug.get('montres')
  const catBijouxId = categoryIdBySlug.get('bijoux')
  console.log('✓ Categories créées')

  // ── Brands ───────────────────────────────────────────────────────────
  const brands = [
    'Rolex', 'Casio', 'Seiko', 'Tissot', 'Orient', 'Geneva', 
    'Lacoste', 'Tommy Hilfiger', 'SKMEI', 'OLEVS', 'Titan', 'CIVO'
  ].map(name => ({
    name,
    slug: name.toLowerCase().replace(/ /g, '-'),
  }))
  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: {},
      create: brand,
    })
  }
  console.log('✓ Brands créées')

  const seiko = await prisma.brand.findUnique({ where: { slug: 'seiko' } })
  const tissot = await prisma.brand.findUnique({ where: { slug: 'tissot' } })
  const casioBrand = await prisma.brand.findUnique({ where: { slug: 'casio' } })
  const genevaBrand = await prisma.brand.findUnique({ where: { slug: 'geneva' } })
  const lacosteBrand = await prisma.brand.findUnique({ where: { slug: 'lacoste' } })
  const tommyBrand = await prisma.brand.findUnique({ where: { slug: 'tommy-hilfiger' } })
  const skmeiBrand = await prisma.brand.findUnique({ where: { slug: 'skmei' } })
  const olevsBrand = await prisma.brand.findUnique({ where: { slug: 'olevs' } })
  const titanBrand = await prisma.brand.findUnique({ where: { slug: 'titan' } })
  const civoBrand = await prisma.brand.findUnique({ where: { slug: 'civo' } })

  // ── Produits démo ────────────────────────────────────────────────────
  type SeedProduct = {
    name: string
    slug: string
    description: string
    price: number
    comparePrice: number | null
    sku: string | null
    stock: number
    isFeatured: boolean
    categoryId: string
    brandId: string | null | undefined
    material?: string | null
    gender?: 'HOMME' | 'FEMME' | 'UNISEX'
    imageUrls: string[]
    specs: Array<{ label: string; value: string }>
    tags: string[]
  }

  const products: SeedProduct[] = [
    {
      name: 'Seiko Presage Automatique',
      slug: 'seiko-presage-automatique',
      description: 'Une montre automatique élégante avec cadran nacré et bracelet en cuir véritable. Le mouvement 4R35 offre une réserve de marche de 41 heures.',
      price: 185000,
      comparePrice: 220000,
      sku: 'SPB-001',
      stock: 5,
      isFeatured: true,
      categoryId: categoryIdBySlug.get('montres-homme-automatiques') ?? catMontresId!,
      brandId: seiko?.id,
      imageUrls: watchImages.slice(0, 4),
      specs: [
        { label: 'Mouvement', value: 'Automatique Seiko 4R35' },
        { label: 'Boîtier', value: 'Acier inoxydable 40.5mm' },
        { label: 'Verre', value: 'Saphir anti-reflet' },
        { label: 'Étanchéité', value: '100m / 10 ATM' },
        { label: 'Bracelet', value: 'Cuir véritable brun' },
        { label: 'Garantie', value: '2 ans' },
      ],
      tags: ['automatique', 'presage', 'cuir', 'classique'],
    },
    {
      name: 'Tissot PRX Powermatic 80',
      slug: 'tissot-prx-powermatic-80',
      description: 'Le style intégré des années 70 avec la technologie d\'aujourd\'hui. Mouvement Powermatic 80 avec 80 heures de réserve de marche.',
      price: 320000,
      comparePrice: null,
      sku: 'T137-001',
      stock: 3,
      isFeatured: true,
      categoryId: categoryIdBySlug.get('montres-homme-automatiques') ?? catMontresId!,
      brandId: tissot?.id,
      imageUrls: watchImages.slice(4, 8),
      specs: [
        { label: 'Mouvement', value: 'ETA Powermatic 80.411' },
        { label: 'Boîtier', value: 'Acier 40mm' },
        { label: 'Verre', value: 'Saphir' },
        { label: 'Bracelet', value: 'Bracelet intégré acier' },
        { label: 'Garantie', value: '2 ans' },
      ],
      tags: ['automatique', 'tissot', 'acier', 'classique', 'luxe'],
    },
    {
      name: 'Chaîne Or 18 Carats - 50cm',
      slug: 'chaine-or-18-carats-50cm',
      description: 'Chaîne maille gourmette en or 18 carats, longueur 50cm. Fermoir mousqueton de sécurité. Certificat d\'authenticité inclus.',
      price: 450000,
      comparePrice: null,
      sku: 'CH-OR-50',
      stock: 8,
      isFeatured: true,
      categoryId: categoryIdBySlug.get('bijoux-colliers-or') ?? catBijouxId!,
      brandId: null,
      imageUrls: [],
      specs: [
        { label: 'Matière', value: 'Or 18 carats (750/1000)' },
        { label: 'Longueur', value: '50cm' },
        { label: 'Maille', value: 'Gourmette' },
        { label: 'Fermoir', value: 'Mousqueton sécurisé' },
        { label: 'Poids', value: '8.5g' },
      ],
      tags: ['chaine-or', 'or-18-carats', 'bijou', 'luxe'],
    },
    {
      name: 'Montre Sport Chronographe',
      slug: 'montre-sport-chronographe',
      description: 'Chronographe sportif avec lunette en céramique, mouvement quartz japonais haute précision et étanchéité 200m.',
      price: 95000,
      comparePrice: 120000,
      sku: 'MSC-002',
      stock: 12,
      isFeatured: false,
      categoryId: categoryIdBySlug.get('montres-homme-quartz') ?? catMontresId!,
      brandId: seiko?.id,
      imageUrls: watchImages.slice(8, 12),
      specs: [
        { label: 'Mouvement', value: 'Quartz Seiko VK63' },
        { label: 'Boîtier', value: 'Acier 44mm' },
        { label: 'Lunette', value: 'Céramique noire' },
        { label: 'Étanchéité', value: '200m / 20 ATM' },
        { label: 'Bracelet', value: 'Acier bracelet' },
      ],
      tags: ['chronographe', 'sport', 'quartz', 'ceramique'],
    },
    {
      name: 'Geneva Luxury Gold',
      slug: 'geneva-luxury-gold',
      description: 'Montre bracelet automatique en or pour homme. Quartz avec triple affichage et calendrier.',
      price: 45000,
      comparePrice: 65000,
      sku: 'GEN-001',
      stock: 10,
      isFeatured: true,
      categoryId: catMontresId!,
      brandId: genevaBrand?.id,
      imageUrls: ['/images/Montres/GENEVA Luxury Gold Mens Stainless Steel Three Eyes Automatic Quartz Business Wristwatch Men Watch Relo for Men.jpeg'],
      specs: [{ label: 'Style', value: 'Business / Luxe' }],
      tags: ['geneva', 'gold', 'men'],
    },
    {
      name: 'Relógio Geneva Luxo',
      slug: 'relogio-geneva-luxo',
      description: 'Elegância atemporal em cada detalhe. Design luxueux et moderne pour hommes.',
      price: 38000,
      comparePrice: 50000,
      sku: 'GEN-002',
      stock: 5,
      isFeatured: false,
      categoryId: catMontresId!,
      brandId: genevaBrand?.id,
      imageUrls: ['/images/Montres/Relógio Geneva Luxo Masculino – Elegância Atemporal em Cada Detalhe.jpeg'],
      specs: [{ label: 'Style', value: 'Casual' }],
      tags: ['geneva'],
    },
    {
      name: 'Casio Standard Business',
      slug: 'casio-standard-business',
      description: 'Casio montres pour hommes série STANDARD affaires décontractées, mouvement à quartz bracelet en métal.',
      price: 25000,
      comparePrice: 35000,
      sku: 'CAS-001',
      stock: 15,
      isFeatured: true,
      categoryId: catMontresId!,
      brandId: casioBrand?.id,
      imageUrls: ['/images/Montres/Casio montres pour hommes série STANDARD affaires décontractées, mouvement à quartz bracelet en.jpeg'],
      specs: [{ label: 'Mouvement', value: 'Quartz' }],
      tags: ['casio', 'business'],
    },
    {
      name: 'Lacoste 12_12 Classic',
      slug: 'lacoste-12-12-classic',
      description: 'Lacoste 12_12 Men\'s Classic Water Resistant Quartz Watch. Célèbre design de la marque au crocodile.',
      price: 55000,
      comparePrice: 75000,
      sku: 'LAC-001',
      stock: 8,
      isFeatured: false,
      categoryId: catMontresId!,
      brandId: lacosteBrand?.id,
      imageUrls: ['/images/Montres/Lacoste 12_12 Men\'s Classic Water Resistant Quartz Watch.jpeg'],
      specs: [{ label: 'Mouvement', value: 'Quartz' }],
      tags: ['lacoste', 'sport'],
    },
    {
      name: 'Tommy Hilfiger Rose Gold',
      slug: 'tommy-hilfiger-rose-gold',
      description: 'Tommy Hilfiger Rose Gold Chronograph Watch for Women _ Luxury Stainless Steel Ladies Watch.',
      price: 85000,
      comparePrice: 110000,
      sku: 'TOM-001',
      stock: 3,
      isFeatured: true,
      categoryId: catMontresId!,
      brandId: tommyBrand?.id,
      imageUrls: ['/images/Montres/Tommy Hilfiger Rose Gold Chronograph Watch for Women _ Luxury Stainless Steel Ladies Watch.jpeg'],
      specs: [{ label: 'Genre', value: 'Femme' }],
      tags: ['tommy', 'rose gold', 'femme'],
    },
    {
      name: 'SKMEI Rose Gold Bracelet',
      slug: 'skmei-rose-gold',
      description: 'SKMEI Rose Gold Bracelet Watch for Women _ Diamond Dial Elegant Ladies Analog Watch.',
      price: 22000,
      comparePrice: 30000,
      sku: 'SKM-001',
      stock: 12,
      isFeatured: false,
      categoryId: catMontresId!,
      brandId: skmeiBrand?.id,
      imageUrls: ['/images/Montres/SKMEI Rose Gold Bracelet Watch for Women _ Diamond Dial Elegant Ladies Analog Watch.jpeg'],
      specs: [{ label: 'Genre', value: 'Femme' }],
      tags: ['skmei', 'femme'],
    },
    {
      name: 'OLEVS Gold Business',
      slug: 'olevs-gold-business',
      description: 'OLEVS Hommes Montre en Cuir Brun Boîtier en Or Analogique Quartz Mode Casual Business Dress Montre.',
      price: 42000,
      comparePrice: 58000,
      sku: 'OLE-001',
      stock: 20,
      isFeatured: true,
      categoryId: catMontresId!,
      brandId: olevsBrand?.id,
      imageUrls: ['/images/Montres/OLEVS Hommes Montre en Cuir Brun BoîTier en Or Analogique Quartz Mode Casual Business Dress Montre - Bracelet Date Night Light ImperméAble.jpeg'],
      specs: [{ label: 'Mouvement', value: 'Quartz' }],
      tags: ['olevs', 'cuir'],
    },
    {
      name: 'Titan Raga Showstopper',
      slug: 'titan-raga',
      description: 'Titan Raga Showstopper Rose Gold Watch for Women _ Crystal Bezel Bracelet Ladies Watch.',
      price: 65000,
      comparePrice: 85000,
      sku: 'TIT-001',
      stock: 7,
      isFeatured: false,
      categoryId: catMontresId!,
      brandId: titanBrand?.id,
      imageUrls: ['/images/Montres/Titan Raga Showstopper Rose Gold Watch for Women _ Crystal Bezel Bracelet Ladies Watch.jpeg'],
      specs: [{ label: 'Genre', value: 'Femme' }],
      tags: ['titan', 'femme'],
    },
    {
      name: 'CIVO Women Luxury',
      slug: 'civo-women-luxury',
      description: 'CIVO Montre Femme Acier Inoxydable Bracelets de Etanche Luxe Analogique Quartz Mode Décontractée Cadeaux.',
      price: 28000,
      comparePrice: 40000,
      sku: 'CIV-001',
      stock: 15,
      isFeatured: true,
      categoryId: catMontresId!,
      brandId: civoBrand?.id,
      imageUrls: ['/images/Montres/CIVO Montre Femme Acier Inoxydable Bracelets de Etanche Luxe Analogique Quartz Mode Décontractée Cadeaux.jpeg'],
      specs: [{ label: 'Mouvement', value: 'Quartz' }],
      tags: ['civo', 'femme'],
    },
    {
      name: 'Quartz Sport Calendar',
      slug: 'quartz-sport-calendar',
      description: 'Alloy Steel Band Men\'s Sports Casual Watch With Calendar, Suitable For Daily Life.',
      price: 18000,
      comparePrice: 25000,
      sku: 'QRT-001',
      stock: 30,
      isFeatured: false,
      categoryId: catMontresId!,
      brandId: null,
      imageUrls: ['/images/Montres/Alloy Steel Band Men\'s Sports Casual Watch With Calendar, Suitable For Daily Life.jpeg'],
      specs: [{ label: 'Mouvement', value: 'Quartz' }],
      tags: ['quartz', 'sport'],
    },
    {
      name: 'Smartwatch Connectée',
      slug: 'smartwatch-connectee',
      description: 'Montre connectée intelligente avec suivi d\'activité, rythme cardiaque et notifications.',
      price: 35000,
      comparePrice: 45000,
      sku: 'SMT-001',
      stock: 10,
      isFeatured: true,
      categoryId: catMontresId!,
      brandId: null,
      imageUrls: ['/images/Montres/connecté.jpeg'],
      specs: [{ label: 'Fonction', value: 'Connectée' }],
      tags: ['smartwatch', 'sport'],
    },
    {
      name: 'Alloy Steel Sport',
      slug: 'alloy-steel-sport',
      description: 'Montre de sport en acier idéale pour un usage intensif au quotidien.',
      price: 20000,
      comparePrice: 28000,
      sku: 'ALL-001',
      stock: 25,
      isFeatured: false,
      categoryId: catMontresId!,
      brandId: null,
      imageUrls: ['/images/Montres/1772969016676.png'],
      specs: [{ label: 'Matériau', value: 'Acier' }],
      tags: ['sport'],
    },
    {
      name: 'Luxury Business Watch',
      slug: 'luxury-business-watch',
      description: 'Montre luxueuse pour le travail. Finition premium et design épuré pour les professionnels.',
      price: 48000,
      comparePrice: 70000,
      sku: 'LUX-001',
      stock: 12,
      isFeatured: true,
      categoryId: catMontresId!,
      brandId: null,
      imageUrls: ['/images/Montres/1772968991107.png'],
      specs: [{ label: 'Style', value: 'Business' }],
      tags: ['business', 'luxe'],
    },
  ]

  // ── Produits de test (perf / squeletons / checkout / filtrage) ───────
  const testCountRaw = Number(process.env.SEED_TEST_PRODUCTS_COUNT ?? 100)
  const testProductsCount =
    Number.isFinite(testCountRaw) && testCountRaw > 0 ? Math.floor(testCountRaw) : 100

  const leafCategorySlugs = [
    'montres-homme-quartz',
    'montres-homme-automatiques',
    'montres-homme-connectees',
    'montres-femme-classiques',
    'montres-femme-bijoux',
    'montres-enfant',
    'bijoux-colliers-or',
    'bijoux-colliers-argent',
    'bijoux-bagues-fiancailles',
    'bijoux-alliances',
    'bijoux-bagues-cocktail',
    'bijoux-boucles-puces',
    'bijoux-boucles-creoles',
    'bijoux-boucles-pendantes',
    'bijoux-bracelets-joncs',
    'bijoux-bracelets-chaine',
    'bijoux-bracelets-manchette',
    'accessoires-bracelets-cuir',
    'accessoires-bracelets-metal',
    'accessoires-bracelets-caoutchouc',
    'accessoires-coffrets-ecrins',
    'accessoires-outils-entretien',
  ].filter((slug) => categoryIdBySlug.has(slug))

  const allBrands = await prisma.brand.findMany({ select: { id: true, name: true, slug: true } })

  const pickImages = (index: number, count: number) => {
    if (watchImages.length === 0) return []
    const start = (index * 7) % watchImages.length
    const urls: string[] = []
    for (let i = 0; i < Math.min(count, watchImages.length); i++) {
      urls.push(watchImages[(start + i) % watchImages.length]!)
    }
    return urls
  }

  const testProducts: SeedProduct[] = []

  for (let i = 1; i <= testProductsCount; i++) {
    const rand = createRng(i * 1337)
    const categorySlug = leafCategorySlugs.length
      ? leafCategorySlugs[(i - 1) % leafCategorySlugs.length]!
      : 'montres'

    const categoryId = categoryIdBySlug.get(categorySlug) ?? catMontresId ?? catBijouxId ?? ''
    if (!categoryId) continue

    const categoryName = categoryNameBySlug.get(categorySlug) ?? categorySlug

    const kind = categorySlug.startsWith('montres-')
      ? 'watch'
      : categorySlug.startsWith('bijoux-')
        ? 'jewelry'
        : categorySlug.startsWith('accessoires-')
          ? 'accessory'
          : 'product'

    const gender: SeedProduct['gender'] = categorySlug.includes('homme')
      ? 'HOMME'
      : categorySlug.includes('femme')
        ? 'FEMME'
        : 'UNISEX'

    const brand =
      kind === 'watch' && allBrands.length
        ? pickOne(allBrands, rand)
        : kind !== 'watch' && allBrands.length && rand() < 0.35
          ? pickOne(allBrands, rand)
          : null

    const num = pad(i, 3)
    const nameSuffix =
      kind === 'watch'
        ? categorySlug.includes('quartz')
          ? 'Quartz'
          : categorySlug.includes('automatiques')
            ? 'Automatique'
            : categorySlug.includes('connectees')
              ? 'Connectée'
              : 'Classique'
        : kind === 'jewelry'
          ? categorySlug.includes('colliers')
            ? 'Collier'
            : categorySlug.includes('bagues')
              ? 'Bague'
              : categorySlug.includes('boucles')
                ? 'Boucles'
                : categorySlug.includes('bracelets')
                  ? 'Bracelet'
                  : 'Bijou'
          : kind === 'accessory'
            ? categorySlug.includes('bracelets')
              ? 'Bracelet'
              : categorySlug.includes('coffrets')
                ? 'Coffret'
                : 'Accessoire'
            : 'Produit'

    const namePrefix =
      kind === 'watch'
        ? `${brand?.name ?? 'Le Cadran'}`
        : kind === 'jewelry'
          ? 'Bijou'
          : kind === 'accessory'
            ? 'Accessoire'
            : 'Produit'

    const slug = `test-${categorySlug}-${num}`
    const sku = `LC-TEST-${pad(i, 4)}`

    const priceRange =
      kind === 'watch' ? [45000, 450000] : kind === 'jewelry' ? [15000, 600000] : [5000, 120000]
    const price = Math.round((priceRange[0] + rand() * (priceRange[1] - priceRange[0])) / 500) * 500

    const comparePrice =
      rand() < 0.28 ? Math.round(price * (1.12 + rand() * 0.38) / 500) * 500 : null

    const stock = rand() < 0.08 ? 0 : 1 + Math.floor(rand() * 30)
    const isFeatured = rand() < 0.12

    const material =
      kind === 'watch'
        ? pickOne(['Acier inoxydable', 'Titane', 'Céramique', 'Cuir', 'Silicone'], rand)
        : kind === 'jewelry'
          ? pickOne(['Or 18 carats', 'Argent 925', 'Acier inoxydable', 'Plaqué or'], rand)
          : pickOne(['Cuir', 'Acier', 'Caoutchouc', 'Tissu'], rand)

    const imageUrls = pickImages(i, kind === 'watch' ? 3 : 2)

    const specs =
      kind === 'watch'
        ? [
          {
            label: 'Mouvement',
            value: categorySlug.includes('quartz')
              ? 'Quartz japonais haute précision'
              : categorySlug.includes('connectees')
                ? 'Connectée (Bluetooth / notifications)'
                : 'Automatique (réserve 40h)',
          },
          { label: 'Boîtier', value: `${material} • ${36 + Math.floor(rand() * 10)}mm` },
          { label: 'Verre', value: pickOne(['Minéral', 'Saphir', 'Acrylique'], rand) },
          { label: 'Étanchéité', value: pickOne(['30m', '50m', '100m', '200m'], rand) },
          { label: 'Garantie', value: '2 ans' },
        ]
        : kind === 'jewelry'
          ? [
            { label: 'Matière', value: material },
            { label: 'Finition', value: pickOne(['Polie', 'Brossée', 'Martelée'], rand) },
            { label: 'Poids', value: `${(3 + rand() * 20).toFixed(1)}g` },
            { label: 'Certificat', value: rand() < 0.6 ? 'Inclus' : 'Sur demande' },
          ]
          : [
            { label: 'Matière', value: material },
            { label: 'Compatibilité', value: 'Universelle' },
            { label: 'Entretien', value: 'Nettoyage doux' },
          ]

    const description =
      kind === 'watch'
        ? `${categoryName} - modèle de test ${num}. Parfait pour tester le catalogue, le panier, le checkout et le rendu des pages.`
        : `${categoryName} - pièce de test ${num}. Produit généré pour tester les filtres, le chargement et l’expérience mobile.`

    const tags = Array.from(
      new Set(
        [
          'test',
          kind,
          categorySlug,
          gender?.toLowerCase(),
          nameSuffix.toLowerCase(),
          brand?.slug,
          isFeatured ? 'featured' : null,
          stock === 0 ? 'rupture' : null,
        ].filter(Boolean) as string[]
      )
    )

    testProducts.push({
      name: `${namePrefix} ${nameSuffix} - Test ${num}`,
      slug,
      description,
      price,
      comparePrice,
      sku,
      stock,
      isFeatured,
      categoryId,
      brandId: brand?.id ?? null,
      material,
      gender,
      imageUrls,
      specs,
      tags,
    })
  }

  const allProducts = [...products, ...testProducts]

  for (const p of allProducts) {
    const { specs, tags, imageUrls, ...data } = p
    const images = (imageUrls ?? []).map((url: string, idx: number) => ({
      url,
      alt: data.name,
      position: idx,
      isPrimary: idx === 0,
    }))
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        ...data,
        isActive: true,
        images: { deleteMany: {}, create: images },
        specs: { deleteMany: {}, create: specs },
        tags: { deleteMany: {}, create: tags.map((tag: string) => ({ tag })) },
      },
      create: {
        ...data,
        isActive: true,
        images: { create: images },
        specs: { create: specs },
        tags: { create: tags.map(tag => ({ tag })) },
      },
    })
  }
  console.log(`✓ Produits créés: ${products.length} démo + ${testProducts.length} test`)

  console.log('\n✅ Seed terminé avec succès !')
  console.log('─────────────────────────────────')
  console.log('Admin email:   ', adminEmail)
  console.log(
    process.env.SEED_ADMIN_PASSWORD
      ? 'Admin password: (celui fourni via SEED_ADMIN_PASSWORD)'
      : 'Admin password: voir le message ⚠ ci-dessus (généré, affiché une seule fois)'
  )
  console.log('─────────────────────────────────')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
