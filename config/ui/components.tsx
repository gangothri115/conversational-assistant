// Define components that will be used by the generate_ui tool
// Updates the componentsMap object to map React components to the components defined in config/components-definition.ts

import React from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts'
import { ChartConfig, ChartContainer } from '@/components/ui/chart'
import { getComponent } from '@/lib/components-mapping'
import {
  addToCart,
  selectOrder,
  cancelOrder,
  submitProductRequest
} from '@/config/user-actions'
import { Button } from '@/components/ui/button'

const formatKey = (key: string) =>
  key.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_')

const getChartConfig = (): ChartConfig => ({
  value: {
    label: 'Value',
    color: '#8b5cf6'
  }
})

const getChartData = (columns: { label?: string; value?: string | number }[]) => {
  return columns
    .filter(item => item.label && item.value !== undefined && item.value !== '')
    .map((item, index) => ({
      id: index,
      label: String(item.label),
      value: Number(item.value)
    }))
    .filter(item => Number.isFinite(item.value))
}

export const HeaderComponent = ({ content }: { content?: string }) => {
  return (
    <div>
      <h1 className="text-sm text-stone-900 font-medium">{content}</h1>
    </div>
  )
}

export const BarChartComponent = ({
  columns,
  title
}: {
  columns?: { label?: string; value?: string | number }[]
  title?: string
}) => {
  if (!columns?.length) return null

  const chartData = getChartData(columns)

  if (!chartData.length) {
    return <p className="p-4 text-sm text-muted-foreground">No valid numerical data available.</p>
  }

  return (
    <div className="w-full rounded-xl border border-border bg-card p-4 text-card-foreground">
      {title && <h3 className="mb-4 text-base font-semibold">{title}</h3>}
      <ChartContainer config={getChartConfig()} className="min-h-[260px] w-full">
        <BarChart accessibilityLayer data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
          />
          <YAxis orientation="left" width={45} />
          <Tooltip
            cursor={{ fill: 'hsl(var(--muted))', opacity: 0.35 }}
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              color: 'hsl(var(--foreground))'
            }}
            formatter={(value) => [value, 'Value']}
          />
          <Bar
            dataKey="value"
            fill="var(--color-value)"
            radius={[6, 6, 0, 0]}
            barSize={38}
          />
        </BarChart>
      </ChartContainer>
    </div>
  )
}

export const TableComponent = ({
  columns,
  rows
}: {
  columns?: { key?: string; title?: string }[]
  rows?: any[]
}) => (
  <Table>
    <TableHeader>
      <TableRow>
        {columns?.map((column, index) => (
          <TableHead key={index}>{column.title}</TableHead>
        ))}
      </TableRow>
    </TableHeader>
    <TableBody>
      {rows?.map((row, index) => (
        <TableRow key={index}>
          {row.values?.map((value: string, index: number) => (
            <TableCell key={index}>{value}</TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  </Table>
)

export const ItemComponent = ({
  id,
  item_name,
  primary_image,
  description,
  price,
  isCompared = false,
  onCompareToggle
}: any) => (
  <div className="flex flex-col gap-3 border border-border bg-card text-card-foreground p-4 rounded-xl flex-shrink-0 w-56 min-h-[420px]">
    <div className="h-40 w-full flex-shrink-0 overflow-hidden rounded-lg">
      {primary_image && /\.(jpeg|jpg|gif|png|webp)$/i.test(primary_image) ? (
        <img
          src={primary_image.startsWith('http') || primary_image.startsWith('/')
            ? primary_image
            : `/imgs/${primary_image}`}
          alt={item_name || 'Product Image'}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="bg-muted h-full w-full rounded-lg" />
      )}
    </div>

    <div className="flex flex-col gap-2 flex-1">
      <h3 className="text-sm font-semibold leading-5 line-clamp-2 min-h-10">
        {item_name ?? ''}
      </h3>
      <p className="text-xs text-muted-foreground leading-5 line-clamp-3 min-h-[60px]">
        {description ?? ''}
      </p>
    </div>

    <div className="mt-auto flex flex-col gap-3">
      <span className="font-semibold text-base">
        {typeof price === 'number' && Number.isFinite(price)
          ? `$${price.toFixed(2)}`
          : 'Price unavailable'}
      </span>

      <label className="flex items-center gap-2 text-xs cursor-pointer">
        <input
          type="checkbox"
          checked={isCompared}
          onChange={() => onCompareToggle?.(id)}
          className="h-4 w-4 accent-violet-600"
        />
        Compare
      </label>

      <Button size="sm" onClick={() => addToCart(id, item_name, price, primary_image)}>
        Add to cart
      </Button>
    </div>
  </div>
)

export const OrderComponent = ({
  id, total, date, status, products, action = 'view'
}: any) => (
  <div className="flex w-full min-w-0 flex-col gap-2 mb-3">
    <div className="flex w-full min-w-0 flex-col justify-between rounded-lg border bg-white p-4 min-h-72">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-gray-800">
          <div className="flex items-center gap-2">
            Order <span className="font-semibold"> #{id ?? ''} </span>
          </div>
          <div className="text-xs border border-gray-500 rounded-md px-1.5 py-0.5 text-gray-500">
            {status ?? ''}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-gray-500">{date ?? ''}</div>
        </div>
        <div className="flex flex-col gap-2 mt-2">
          {products?.map((product: any, index: number) => (
            <div className="flex min-w-0 items-center gap-2" key={index}>
              <div className="aspect-h-1 aspect-w-1 w-16 h-16 overflow-hidden rounded-lg bg-gray-100 border border-gray-200 xl:aspect-h-8 xl:aspect-w-7">
                {product.item?.primary_image &&
                product.item.primary_image.match(
                  /\.(jpeg|jpg|gif|png|webp)$/
                ) ? (
                  <img
                    src={`/imgs/${product.item.primary_image}`}
                    alt={product.item.item_name}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="animate-pulse bg-gray-200 h-full w-full"></div>
                )}
              </div>

              <div className="min-w-0 flex-1 text-xs text-gray-600 break-words overflow-hidden">
                <span className="text-ellipsis">
                  {product.item?.item_name ?? ''}
                </span>
                <span className="font-semibold ml-1">
                  x {product.quantity ?? ''}
                </span>
              </div>
              <div className="shrink-0 text-xs font-semibold text-gray-800">
                $ {product.item?.price ?? ''}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="text-gray-500 font-semibold">Total</div>
        <div className="font-medium text-gray-900 ">$ {total}</div>
      </div>
    </div>
    <div className="flex justify-start">
      <Button
        size="sm"
        onClick={() => selectOrder({ id, total, date, status, products }, action)}
      >
        {action === 'return' ? 'Select order to return' :
         action === 'complaint' ? 'Select order for complaint' :
         action === 'cancel' ? 'Select order to cancel' : 'Select order'}
      </Button>
    </div>
  </div>
)


export const CancellationForm = ({ order }: any) => {
  const [reason, setReason] = React.useState('')
  const [confirmed, setConfirmed] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const alreadyCancelled = String(order.status).toLowerCase() === 'cancelled'

  const submitCancellation = async () => {
    if (alreadyCancelled || !reason.trim() || !confirmed || submitting) return
    setSubmitting(true)
    try {
      await cancelOrder(order.id, reason.trim())
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-xl rounded-xl border border-gray-200 bg-white p-4 sm:p-6 shadow-md">
      <h3 className="text-lg font-semibold text-gray-900">
        Confirm order cancellation
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        {alreadyCancelled
          ? 'This order has already been cancelled.'
          : 'Review your order and provide a reason before cancelling.'}
      </p>

      <div className="mt-4 rounded-lg bg-gray-50 p-4">
        <div className="flex flex-wrap justify-between gap-2">
          <span className="font-semibold text-gray-800">
            Order #{order.id}
          </span>
          <span className="text-sm text-gray-500">{order.status}</span>
        </div>
        <p className="mt-2 text-sm text-gray-600">
          Order date: {order.date}
        </p>
        <p className="mt-2 font-semibold text-gray-900">
          Total: $ {order.total}
        </p>
      </div>

      <label className="mt-4 block text-sm font-medium text-gray-700">
        Reason for cancellation
      </label>
      <textarea
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder="Please tell us why you want to cancel this order..."
        rows={3}
        className="mt-2 w-full resize-y rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
      />

      <label className="mt-4 flex items-start gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={e => setConfirmed(e.target.checked)}
          className="mt-1"
        />
        I confirm that I want to cancel this order.
      </label>

      <button
        onClick={submitCancellation}
        disabled={alreadyCancelled || !reason.trim() || !confirmed || submitting}
        className="mt-5 w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {alreadyCancelled ? 'Already Cancelled' : submitting ? 'Submitting...' : 'Cancel Order'}
      </button>
    </div>
  )
}

const ProductRequestForm = ({
  order,
  action
}: {
  order: any
  action: 'return' | 'complaint'
}) => {
  const products = order.products || []
  const [selectedProductId, setSelectedProductId] = React.useState(
    products[0]?.item?.id || ''
  )
  const [details, setDetails] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState('')
  const submittedRef = React.useRef(false)

  const selectedProduct = products.find(
    (entry: any) => (entry.item?.id || entry.id) === selectedProductId
  )
  const productName = selectedProduct?.item?.item_name || 'Selected product'

  const submit = async () => {
    if (!selectedProductId || !details.trim() || submitting || submittedRef.current) return
    submittedRef.current = true
    setSubmitting(true)
    setErrorMessage('')
    try {
      await submitProductRequest(
        order.id,
        selectedProductId,
        productName,
        action,
        details.trim()
      )
      setSubmitted(true)
    } catch (error) {
      submittedRef.current = false
      setErrorMessage(
        error instanceof Error ? error.message : 'Submission failed. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-xl rounded-xl border bg-white p-5 shadow-md">
      <h3 className="text-lg font-semibold text-gray-900">
        {action === 'return' ? 'Select product to return' : 'Select product for complaint'}
      </h3>
      <p className="mt-1 text-sm text-gray-600">Order #{order.id}</p>

      <div className="mt-4 space-y-2">
        {products.map((entry: any, index: number) => {
          const product = entry.item || entry
          const productId = product.id || entry.id
          const selected = selectedProductId === productId

          return (
            <button
              type="button"
              key={productId || index}
              onClick={() => setSelectedProductId(productId)}
              className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left ${
                selected ? 'border-black bg-gray-100' : 'border-gray-200'
              }`}
            >
              <input type="radio" checked={selected} readOnly />
              {product.primary_image || product.image ? (
                <img
                  src={
                    (product.primary_image || product.image).startsWith('http') ||
                    (product.primary_image || product.image).startsWith('/')
                      ? product.primary_image || product.image
                      : `/imgs/${product.primary_image || product.image}`
                  }
                  alt={product.item_name || product.name || 'Product'}
                  className="h-14 w-14 rounded-md object-cover"
                />
              ) : null}
              <span className="text-sm font-medium text-gray-800">
                {product.item_name || product.name || 'Product'}
                {' '}× {entry.quantity || 1}
              </span>
            </button>
          )
        })}
      </div>

      <label className="mt-4 block text-sm font-medium text-gray-700">
        {action === 'return' ? 'Reason for return' : 'Complaint details'}
      </label>
      <textarea
        value={details}
        onChange={event => setDetails(event.target.value)}
        rows={3}
        placeholder={
          action === 'return'
            ? 'Why do you want to return this product?'
            : 'Describe the problem with this product...'
        }
        className="mt-2 w-full rounded-lg border border-gray-300 p-3 text-sm"
      />

      {submitted && (
        <div className="mt-4 rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-800">
          {action === 'return'
            ? 'Return request submitted successfully!'
            : 'Complaint submitted successfully!'}
        </div>
      )}

      {errorMessage && (
        <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <Button
        className="mt-4 w-full"
        disabled={!selectedProductId || !details.trim() || submitting || submitted}
        onClick={submit}
      >
        {submitting
          ? 'Submitting...'
          : submitted
            ? 'Submitted'
            : action === 'return'
              ? 'Submit return request'
              : 'Submit complaint'}
      </Button>
    </div>
  )
}

export const ReturnProductForm = ({ order }: any) => (
  <ProductRequestForm order={order} action="return" />
)

export const ComplaintProductForm = ({ order }: any) => (
  <ProductRequestForm order={order} action="complaint" />
)

export const CardComponent = ({ children }: { children?: any[] }) => (
  <div className="flex flex-col w-full bg-white rounded-lg p-4 shadow-md mt-2">
    {children ? (
      <div className="flex flex-col gap-4">
        {children.map((child: any, index: number) => (
          <React.Fragment key={index}>{getComponent(child)}</React.Fragment>
        ))}
      </div>
    ) : null}
  </div>
)

export const CarouselComponent = ({ children }: { children?: any[] }) => {
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  const [sortBy, setSortBy] = React.useState<'name' | 'price' | 'weight'>('price')
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc'>('asc')
  const [chartMetric, setChartMetric] = React.useState<'price' | 'weight'>('price')

  const products = children || []

  const selectedProducts = products
    .filter(product => selectedIds.includes(String(product.id)))
    .sort((a, b) => {
      let comparison = 0

      if (sortBy === 'name') {
        comparison = String(a.item_name || '').localeCompare(String(b.item_name || ''))
      } else {
        const aValue = Number(a[sortBy])
        const bValue = Number(b[sortBy])

        comparison =
          (Number.isFinite(aValue) ? aValue : Number.MAX_SAFE_INTEGER) -
          (Number.isFinite(bValue) ? bValue : Number.MAX_SAFE_INTEGER)
      }

      return sortDirection === 'asc' ? comparison : -comparison
    })

  const toggleCompare = (id: string) => {
    const productId = String(id)

    setSelectedIds(current => {
      if (current.includes(productId)) {
        return current.filter(item => item !== productId)
      }

      if (current.length >= 4) return current

      return [...current, productId]
    })
  }

  const chartData = selectedProducts.map(product => ({
    label: product.item_name || 'Product',
    value: Number(product[chartMetric])
  })).filter(item => Number.isFinite(item.value))

  // Orders use the carousel layout without product comparison controls.
  const isOrderCarousel = products.some(child => child.name === 'order')

  if (isOrderCarousel) {
    return (
      <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
        {products.map((child, index) => (
          <div key={child.id || index} className="w-full min-w-0">
            {getComponent(child)}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="flex gap-3 overflow-x-auto w-full pb-4">
        {products.map((child, index) => (
          <React.Fragment key={child.id || index}>
            {getComponent({
              ...child,
              isCompared: selectedIds.includes(String(child.id)),
              onCompareToggle: toggleCompare
            })}
          </React.Fragment>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-border bg-card text-card-foreground p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-sm">Product comparison</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Select 2 to 4 products. Selected: {selectedIds.length}/4
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              disabled={selectedIds.length < 2}
              onClick={() => {
                document.getElementById('product-comparison-table')?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'nearest'
                })
              }}
            >
              Compare Selected ({selectedIds.length})
            </Button>

            {selectedIds.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedIds([])}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        {selectedIds.length === 1 && (
          <p className="mt-3 text-xs text-muted-foreground">
            Select one more product to compare.
          </p>
        )}

        {selectedProducts.length >= 2 && (
          <div id="product-comparison-table" className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h4 className="font-semibold text-sm">
                Selected products comparison
              </h4>

              <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs text-muted-foreground" htmlFor="compare-sort">
                  Sort by
                </label>

                <select
                  id="compare-sort"
                  value={sortBy}
                  onChange={event => setSortBy(event.target.value as 'name' | 'price' | 'weight')}
                  className="rounded-md border border-border bg-background text-foreground px-2 py-2 text-xs"
                >
                  <option value="price">Price</option>
                  <option value="weight">Weight</option>
                  <option value="name">Product name</option>
                </select>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSortDirection(current => current === 'asc' ? 'desc' : 'asc')}
                >
                  {sortDirection === 'asc' ? '↑ Ascending' : '↓ Descending'}
                </Button>
              </div>
            </div>

            <div className="w-full overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[540px] text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="p-3 text-left font-semibold">Specification</th>
                    {selectedProducts.map((product, index) => (
                      <th key={product.id || index} className="p-3 text-left font-semibold min-w-36">
                        {product.item_name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    {
                      label: 'Price',
                      value: (product: any) =>
                        typeof product.price === 'number'
                          ? `$${product.price.toFixed(2)}`
                          : 'Not available'
                    },
                    {
                      label: 'Weight',
                      value: (product: any) =>
                        product.weight != null
                          ? `${product.weight} kg`
                          : 'Not available'
                    },
                    {
                      label: 'Dimensions',
                      value: (product: any) =>
                        product.dimensions || 'Not available'
                    }
                  ].map(row => (
                    <tr key={row.label} className="border-b border-border last:border-0">
                      <td className="p-3 font-medium whitespace-nowrap">{row.label}</td>
                      {selectedProducts.map((product, index) => (
                        <td key={product.id || index} className="p-3">
                          {row.value(product)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {chartData.length >= 2 && (
              <div className="mt-5 rounded-xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <h4 className="font-semibold text-sm">
                      Selected products — {chartMetric === 'price' ? 'Price' : 'Weight'} comparison
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      Compare the selected products visually.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="chart-metric" className="text-xs text-muted-foreground">
                      Compare by
                    </label>
                    <select
                      id="chart-metric"
                      value={chartMetric}
                      onChange={event => setChartMetric(event.target.value as 'price' | 'weight')}
                      className="rounded-md border border-border bg-background text-foreground px-3 py-2 text-xs"
                    >
                      <option value="price">Price ($)</option>
                      <option value="weight">Weight (kg)</option>
                    </select>
                  </div>
                </div>

                <ChartContainer
                  config={getChartConfig()}
                  className="h-[320px] w-full"
                >
                  <BarChart
                    accessibilityLayer
                    data={chartData}
                    margin={{ top: 12, right: 12, left: 4, bottom: 65 }}
                  >
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                      height={75}
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis
                      width={55}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'hsl(var(--muted))', opacity: 0.35 }}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        color: 'hsl(var(--foreground))'
                      }}
                      formatter={(value) => [
                        chartMetric === 'price'
                          ? `$${Number(value).toFixed(2)}`
                          : `${Number(value).toFixed(2)} kg`,
                        chartMetric === 'price' ? 'Price' : 'Weight'
                      ]}
                    />
                    <Bar
                      dataKey="value"
                      name="Price"
                      fill="var(--color-value)"
                      radius={[6, 6, 0, 0]}
                      barSize={42}
                    />
                  </BarChart>
                </ChartContainer>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export const componentsMap = {
  card: CardComponent,
  carousel: CarouselComponent,
  bar_chart: BarChartComponent,
  header: HeaderComponent,
  table: TableComponent,
  item: ItemComponent,
  order: OrderComponent,
  cancellation_form: CancellationForm,
  return_product_form: ReturnProductForm,
  complaint_product_form: ComplaintProductForm
  // update componentsMap to match components passed to generate_ui
}
