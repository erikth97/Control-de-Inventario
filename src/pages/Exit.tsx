import { useState } from 'react';
import { useInventoryStore } from '@/store/inventoryStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ArrowUpFromLine, CheckCircle, AlertCircle } from 'lucide-react';

export function Exit() {
  const { products, addTransaction } = useInventoryStore();
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    quantity: 0,
    operator: '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedProduct = products.find((p) => p.id === formData.productId);

    if (selectedProduct && selectedProduct.quantity < formData.quantity) {
      alert('No hay suficiente stock para esta salida');
      return;
    }

    addTransaction({
      productId: formData.productId,
      type: 'salida',
      quantity: formData.quantity,
      operator: formData.operator,
      notes: formData.notes,
    });
    setShowSuccess(true);
    setFormData({
      productId: '',
      quantity: 0,
      operator: formData.operator,
      notes: '',
    });
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const selectedProduct = products.find((p) => p.id === formData.productId);
  const hasInsufficientStock = selectedProduct && formData.quantity > selectedProduct.quantity;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ArrowUpFromLine className="h-8 w-8" />
        <h2 className="text-3xl font-bold tracking-tight">Registro de Salida</h2>
      </div>

      {showSuccess && (
        <Card className="border-green-500 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle className="h-5 w-5" />
              <p className="font-semibold">Salida registrada exitosamente</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Formulario de Salida</CardTitle>
          <CardDescription>
            Registra la salida de productos del almacén
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="product">Producto</Label>
              <Select
                id="product"
                required
                value={formData.productId}
                onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              >
                <option value="">Selecciona un producto</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} - {product.sku} (Stock: {product.quantity})
                  </option>
                ))}
              </Select>
            </div>

            {selectedProduct && (
              <Card className="bg-muted">
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Stock Actual</p>
                      <p className="text-2xl font-bold">{selectedProduct.quantity}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Ubicación</p>
                      <p className="font-semibold">{selectedProduct.location}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Categoría</p>
                      <p className="font-semibold">{selectedProduct.category}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Stock Mínimo</p>
                      <p className="font-semibold">{selectedProduct.minStock}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-2">
              <Label htmlFor="quantity">Cantidad a Retirar</Label>
              <Input
                id="quantity"
                type="number"
                required
                min="1"
                value={formData.quantity || ''}
                onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
              />
              {selectedProduct && formData.quantity > 0 && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">
                    Stock después de salida: {selectedProduct.quantity - formData.quantity}
                    {selectedProduct.quantity - formData.quantity <= selectedProduct.minStock && (
                      <span className="text-yellow-600 font-semibold ml-2">
                        ⚠️ Stock bajo
                      </span>
                    )}
                  </p>
                  {hasInsufficientStock && (
                    <div className="flex items-center gap-2 text-destructive">
                      <AlertCircle className="h-4 w-4" />
                      <p className="text-sm font-semibold">Stock insuficiente</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="operator">Operador</Label>
              <Input
                id="operator"
                required
                placeholder="Nombre del operador"
                value={formData.operator}
                onChange={(e) => setFormData({ ...formData, operator: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notas</Label>
              <Textarea
                id="notes"
                placeholder="Observaciones adicionales (opcional)"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={!formData.productId || hasInsufficientStock}
            >
              <ArrowUpFromLine className="mr-2 h-4 w-4" />
              Registrar Salida
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
