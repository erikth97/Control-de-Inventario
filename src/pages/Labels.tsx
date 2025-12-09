import { useState, useRef } from 'react';
import { useInventoryStore } from '@/store/inventoryStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { QrCode, Download, Printer } from 'lucide-react';
import QRCode from 'qrcode';

export function Labels() {
  const { products, labels, generateLabel } = useInventoryStore();
  const [selectedProductId, setSelectedProductId] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleGenerateQR = async () => {
    if (!selectedProductId) return;

    const product = products.find((p) => p.id === selectedProductId);
    if (!product) return;

    const qrData = JSON.stringify({
      id: product.id,
      sku: product.sku,
      name: product.name,
    });

    try {
      const dataUrl = await QRCode.toDataURL(qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });

      setQrDataUrl(dataUrl);
      generateLabel(selectedProductId, qrData);

      if (canvasRef.current) {
        await QRCode.toCanvas(canvasRef.current, qrData, {
          width: 300,
          margin: 2,
        });
      }
    } catch (err) {
      console.error('Error generating QR code:', err);
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;

    const product = products.find((p) => p.id === selectedProductId);
    if (!product) return;

    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `qr-${product.sku}.png`;
    link.click();
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow || !qrDataUrl) return;

    const product = products.find((p) => p.id === selectedProductId);

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Etiqueta QR - ${product?.name}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              margin: 0;
              padding: 20px;
            }
            .label {
              border: 2px solid #000;
              padding: 20px;
              text-align: center;
              max-width: 400px;
            }
            .label h2 {
              margin: 0 0 10px 0;
            }
            .label img {
              margin: 20px 0;
            }
            .label p {
              margin: 5px 0;
            }
            @media print {
              body {
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="label">
            <h2>${product?.name}</h2>
            <p><strong>SKU:</strong> ${product?.sku}</p>
            <p><strong>Categoría:</strong> ${product?.category}</p>
            <img src="${qrDataUrl}" alt="QR Code" />
            <p><strong>Ubicación:</strong> ${product?.location}</p>
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <QrCode className="h-8 w-8" />
        <h2 className="text-3xl font-bold tracking-tight">Generación de Etiquetas QR</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Generar Etiqueta</CardTitle>
            <CardDescription>
              Selecciona un producto para generar su código QR
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="product">Producto</Label>
              <Select
                id="product"
                value={selectedProductId}
                onChange={(e) => {
                  setSelectedProductId(e.target.value);
                  setQrDataUrl('');
                }}
              >
                <option value="">Selecciona un producto</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} - {product.sku}
                  </option>
                ))}
              </Select>
            </div>

            {selectedProduct && (
              <Card className="bg-muted">
                <CardContent className="pt-6">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Nombre:</span>
                      <span className="font-semibold">{selectedProduct.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">SKU:</span>
                      <span className="font-semibold">{selectedProduct.sku}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Categoría:</span>
                      <span className="font-semibold">{selectedProduct.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ubicación:</span>
                      <span className="font-semibold">{selectedProduct.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Stock:</span>
                      <span className="font-semibold">{selectedProduct.quantity}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Button
              onClick={handleGenerateQR}
              disabled={!selectedProductId}
              className="w-full"
            >
              <QrCode className="mr-2 h-4 w-4" />
              Generar Código QR
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Vista Previa</CardTitle>
            <CardDescription>
              Código QR generado para el producto
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {qrDataUrl ? (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="border-2 border-border p-4 rounded-lg bg-white">
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                    <img src={qrDataUrl} alt="QR Code" className="w-64 h-64" />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleDownload} variant="outline" className="flex-1">
                    <Download className="mr-2 h-4 w-4" />
                    Descargar
                  </Button>
                  <Button onClick={handlePrint} variant="outline" className="flex-1">
                    <Printer className="mr-2 h-4 w-4" />
                    Imprimir
                  </Button>
                </div>

                {selectedProduct && (
                  <div className="text-sm text-muted-foreground text-center">
                    Etiqueta generada para: <strong>{selectedProduct.name}</strong>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                <p>Selecciona un producto y genera su código QR</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Etiquetas Generadas</CardTitle>
          <CardDescription>Historial de etiquetas QR generadas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {labels.length > 0 ? (
              labels.map((label) => {
                const product = products.find((p) => p.id === label.productId);
                return (
                  <div
                    key={label.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">{product?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        SKU: {product?.sku} • Generada: {label.generatedAt.toLocaleString()}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedProductId(label.productId);
                        QRCode.toDataURL(label.qrCode).then(setQrDataUrl);
                      }}
                    >
                      Ver
                    </Button>
                  </div>
                );
              })
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No se han generado etiquetas
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
