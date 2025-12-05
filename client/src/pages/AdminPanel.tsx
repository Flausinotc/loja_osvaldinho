import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Loader2, ArrowLeft, Plus, Edit2, Trash2, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminPanel() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"products" | "reviews">("products");
  const [showProductForm, setShowProductForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    deliveryDays: "",
    shippingCost: "",
    warranty: "",
    stock: "",
    category: "",
  });

  const { data: products, isLoading: productsLoading } = trpc.products.list.useQuery();
  const { data: pendingReviews, isLoading: reviewsLoading } = trpc.reviews.getPending.useQuery();

  const createProductMutation = trpc.products.create.useMutation();
  const deleteProductMutation = trpc.products.delete.useMutation();
  const approveReviewMutation = trpc.reviews.approve.useMutation();
  const deleteReviewMutation = trpc.reviews.delete.useMutation();

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProductMutation.mutateAsync({
        name: formData.name,
        price: parseInt(formData.price) * 100,
        description: formData.description,
        deliveryDays: formData.deliveryDays ? parseInt(formData.deliveryDays) : undefined,
        shippingCost: formData.shippingCost ? parseInt(formData.shippingCost) * 100 : undefined,
        warranty: formData.warranty,
        stock: parseInt(formData.stock),
        category: formData.category,
      });
      toast.success("Produto criado com sucesso!");
      setFormData({
        name: "",
        price: "",
        description: "",
        deliveryDays: "",
        shippingCost: "",
        warranty: "",
        stock: "",
        category: "",
      });
      setShowProductForm(false);
    } catch (error) {
      toast.error("Erro ao criar produto");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Tem certeza que deseja deletar este produto?")) return;
    try {
      await deleteProductMutation.mutateAsync({ id });
      toast.success("Produto deletado com sucesso!");
    } catch (error) {
      toast.error("Erro ao deletar produto");
    }
  };

  const handleApproveReview = async (id: number) => {
    try {
      await approveReviewMutation.mutateAsync({ id });
      toast.success("Avaliação aprovada!");
    } catch (error) {
      toast.error("Erro ao aprovar avaliação");
    }
  };

  const handleDeleteReview = async (id: number) => {
    if (!confirm("Tem certeza que deseja deletar esta avaliação?")) return;
    try {
      await deleteReviewMutation.mutateAsync({ id });
      toast.success("Avaliação deletada!");
    } catch (error) {
      toast.error("Erro ao deletar avaliação");
    }
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">
        <p className="text-lg text-muted-foreground mb-4">Acesso restrito a administradores</p>
        <Link href="/">
          <Button>Voltar para Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Painel Administrativo</h1>
          <div className="w-24"></div>
        </div>
      </header>

      {/* Admin Content */}
      <section className="container mx-auto px-4 py-12">
        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-border">
          <button
            onClick={() => setActiveTab("products")}
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${
              activeTab === "products"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Produtos
          </button>
          <button
            onClick={() => setActiveTab("reviews")}
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${
              activeTab === "reviews"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Avaliações Pendentes
          </button>
        </div>

        {/* Products Tab */}
        {activeTab === "products" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-foreground">Gerenciar Produtos</h2>
              <Button onClick={() => setShowProductForm(!showProductForm)}>
                <Plus className="w-4 h-4 mr-2" />
                Novo Produto
              </Button>
            </div>

            {/* Product Form */}
            {showProductForm && (
              <Card className="p-6 mb-8">
                <h3 className="text-xl font-bold text-foreground mb-4">Criar Novo Produto</h3>
                <form onSubmit={handleCreateProduct} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-foreground mb-2">Nome</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleFormChange}
                        required
                        className="w-full px-4 py-2 border border-border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-foreground mb-2">Preço (R$)</label>
                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleFormChange}
                        step="0.01"
                        required
                        className="w-full px-4 py-2 border border-border rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-foreground mb-2">Descrição</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleFormChange}
                      rows={3}
                      className="w-full px-4 py-2 border border-border rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-foreground mb-2">Prazo (dias)</label>
                      <input
                        type="number"
                        name="deliveryDays"
                        value={formData.deliveryDays}
                        onChange={handleFormChange}
                        className="w-full px-4 py-2 border border-border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-foreground mb-2">Frete (R$)</label>
                      <input
                        type="number"
                        name="shippingCost"
                        value={formData.shippingCost}
                        onChange={handleFormChange}
                        step="0.01"
                        className="w-full px-4 py-2 border border-border rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-foreground mb-2">Garantia</label>
                      <input
                        type="text"
                        name="warranty"
                        value={formData.warranty}
                        onChange={handleFormChange}
                        placeholder="ex: 12 meses"
                        className="w-full px-4 py-2 border border-border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-foreground mb-2">Estoque</label>
                      <input
                        type="number"
                        name="stock"
                        value={formData.stock}
                        onChange={handleFormChange}
                        required
                        className="w-full px-4 py-2 border border-border rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-foreground mb-2">Categoria</label>
                    <input
                      type="text"
                      name="category"
                      value={formData.category}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-border rounded-lg"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" disabled={createProductMutation.isPending}>
                      {createProductMutation.isPending ? "Criando..." : "Criar Produto"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowProductForm(false)}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {/* Products List */}
            {productsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="space-y-4">
                {products?.map((product) => (
                  <Card key={product.id} className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-bold text-foreground">{product.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{product.description}</p>
                        <div className="flex gap-4 mt-4 text-sm">
                          <span className="text-primary font-bold">{formatPrice(product.price)}</span>
                          <span className="text-muted-foreground">Estoque: {product.stock}</span>
                          {product.category && (
                            <span className="text-muted-foreground">Categoria: {product.category}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteProduct(product.id)}
                          disabled={deleteProductMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === "reviews" && (
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-6">Avaliações Pendentes de Aprovação</h2>

            {reviewsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : !pendingReviews || pendingReviews.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-lg text-muted-foreground">Nenhuma avaliação pendente</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {pendingReviews.map((review) => (
                  <Card key={review.id} className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-foreground">
                          Produto #{review.productId}
                        </h3>
                        <div className="flex gap-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <span
                              key={i}
                              className={`text-lg ${
                                i < review.rating ? "text-yellow-400" : "text-gray-300"
                              }`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString("pt-BR")}
                      </span>
                    </div>

                    <p className="text-muted-foreground mb-4">{review.comment}</p>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApproveReview(review.id)}
                        disabled={approveReviewMutation.isPending}
                        className="bg-green-500 hover:bg-green-600"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Aprovar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteReview(review.id)}
                        disabled={deleteReviewMutation.isPending}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Rejeitar
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
