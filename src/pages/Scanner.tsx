import { useState, useEffect, useRef } from 'react';
import { useInventoryStore } from '@/store/inventoryStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScanLine, CheckCircle, Camera, X } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

export function Scanner() {
  const { products, addTransaction } = useInventoryStore();
  const [scanning, setScanning] = useState(false);
  const [scannedProduct, setScannedProduct] = useState<any>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [operator, setOperator] = useState('');
  const [notes, setNotes] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const startScanning = async () => {
    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          try {
            const productData = JSON.parse(decodedText);
            const product = products.find((p) => p.id === productData.id);

            if (product) {
              setScannedProduct(product);
              stopScanning();
            }
          } catch (err) {
            console.error('Error parsing QR code:', err);
          }
        },
        (_errorMessage) => {
          // Error de escaneo, se ignora
        }
      );

      setScanning(true);
    } catch (err) {
      console.error('Error starting scanner:', err);
      alert('Error al iniciar la cámara. Asegúrate de dar permisos de cámara.');
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
    }
    setScanning(false);
  };

  const handleDispatch = () => {
    if (!scannedProduct) return;

    if (scannedProduct.quantity < quantity) {
      alert('No hay suficiente stock para este despacho');
      return;
    }

    addTransaction({
      productId: scannedProduct.id,
      type: 'salida',
      quantity,
      operator,
      notes,
    });

    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);

    setScannedProduct(null);
    setQuantity(1);
    setNotes('');
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        stopScanning();
      }
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ScanLine className="h-8 w-8" />
        <h2 className="text-3xl font-bold tracking-tight">Scanner QR - Despacho</h2>
      </div>

      {showSuccess && (
        <Card className="border-green-500 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle className="h-5 w-5" />
              <p className="font-semibold">Despacho registrado exitosamente</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Escanear Código QR</CardTitle>
            <CardDescription>
              Usa la cámara para escanear el código QR del producto
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div id="qr-reader" className="w-full"></div>

            {!scanning && !scannedProduct && (
              <Button onClick={startScanning} className="w-full">
                <Camera className="mr-2 h-4 w-4" />
                Iniciar Escaneo
              </Button>
            )}

            {scanning && (
              <Button onClick={stopScanning} variant="destructive" className="w-full">
                <X className="mr-2 h-4 w-4" />
                Detener Escaneo
              </Button>
            )}

            {scannedProduct && (
              <Card className="bg-green-50 border-green-500">
                <CardContent className="pt-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-green-700 mb-3">
                      <CheckCircle className="h-5 w-5" />
                      <p className="font-semibold">Producto Escaneado</p>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Nombre:</span>
                        <span className="font-semibold">{scannedProduct.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">SKU:</span>
                        <span className="font-semibold">{scannedProduct.sku}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Stock Actual:</span>
                        <span className="font-semibold">{scannedProduct.quantity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Ubicación:</span>
                        <span className="font-semibold">{scannedProduct.location}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Despacho de Producto</CardTitle>
            <CardDescription>
              Completa la información del despacho
            </CardDescription>
          </CardHeader>
          <CardContent>
            {scannedProduct ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Cantidad a Despachar</Label>
                  <Input
                    id="quantity"
                    type="number"
                    required
                    min="1"
                    max={scannedProduct.quantity}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  />
                  <p className="text-sm text-muted-foreground">
                    Stock después de despacho: {scannedProduct.quantity - quantity}
                    {scannedProduct.quantity - quantity <= scannedProduct.minStock && (
                      <span className="text-yellow-600 font-semibold ml-2">
                        ⚠️ Stock bajo
                      </span>
                    )}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="operator">Operador</Label>
                  <Input
                    id="operator"
                    required
                    placeholder="Nombre del operador"
                    value={operator}
                    onChange={(e) => setOperator(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notas de Despacho</Label>
                  <Textarea
                    id="notes"
                    placeholder="Destino, observaciones, etc. (opcional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleDispatch}
                    className="flex-1"
                    disabled={!operator || quantity < 1 || quantity > scannedProduct.quantity}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Confirmar Despacho
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setScannedProduct(null);
                      setQuantity(1);
                      setNotes('');
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                <p>Escanea un código QR para comenzar</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Instrucciones</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
            <li>Haz clic en "Iniciar Escaneo" para activar la cámara</li>
            <li>Apunta la cámara hacia el código QR del producto</li>
            <li>Una vez escaneado, completa la información del despacho</li>
            <li>Confirma el despacho para registrar la salida del producto</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
