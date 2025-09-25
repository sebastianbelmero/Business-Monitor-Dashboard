"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { 
  MapPin, 
  Plus, 
  Edit, 
  Trash, 
  MoreHorizontal,
  Building2,
  Users,
  Settings
} from "lucide-react"
import { toast } from "sonner"

interface Area {
  id: string
  name: string
  description?: string
  coordinates?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count: {
    businesses: number
  }
}

interface AreaFormData {
  name: string
  description: string
  coordinates: string
  isActive: boolean
}

export default function AdminAreasPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [areas, setAreas] = useState<Area[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingArea, setEditingArea] = useState<Area | null>(null)
  const [formData, setFormData] = useState<AreaFormData>({
    name: "",
    description: "",
    coordinates: "",
    isActive: true
  })

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    } else if (session?.user?.role !== "ADMIN") {
      router.push("/dashboard")
      toast.error("Access denied. Admin privileges required.")
    }
  }, [status, session, router])

  useEffect(() => {
    if (session?.user?.role === "ADMIN") {
      fetchAreas()
    }
  }, [session])

  const fetchAreas = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/areas')
      if (!response.ok) {
        throw new Error('Failed to fetch areas')
      }
      const data = await response.json()
      setAreas(data)
    } catch (error) {
      console.error('Error fetching areas:', error)
      toast.error("Failed to load areas")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error("Area name is required")
      return
    }

    try {
      const url = editingArea ? `/api/areas/${editingArea.id}` : '/api/areas'
      const method = editingArea ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to save area')
      }

      toast.success(editingArea ? "Area updated successfully" : "Area created successfully")
      setIsDialogOpen(false)
      resetForm()
      fetchAreas()
    } catch (error) {
      console.error('Error saving area:', error)
      toast.error(error instanceof Error ? error.message : "Failed to save area")
    }
  }

  const handleDelete = async (area: Area) => {
    if (area._count.businesses > 0) {
      toast.error("Cannot delete area with existing businesses")
      return
    }

    if (!confirm(`Are you sure you want to delete "${area.name}"?`)) {
      return
    }

    try {
      const response = await fetch(`/api/areas/${area.id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to delete area')
      }

      toast.success("Area deleted successfully")
      fetchAreas()
    } catch (error) {
      console.error('Error deleting area:', error)
      toast.error("Failed to delete area")
    }
  }

  const handleEdit = (area: Area) => {
    setEditingArea(area)
    setFormData({
      name: area.name,
      description: area.description || "",
      coordinates: area.coordinates || "",
      isActive: area.isActive
    })
    setIsDialogOpen(true)
  }

  const resetForm = () => {
    setEditingArea(null)
    setFormData({
      name: "",
      description: "",
      coordinates: "",
      isActive: true
    })
  }

  const openCreateDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  if (status === "loading" || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session || session?.user?.role !== "ADMIN") {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Areas</h1>
          <p className="text-muted-foreground">
            Manage geographical areas for business monitoring
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add Area
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Areas ({areas.length})
          </CardTitle>
          <CardDescription>
            Configure and manage monitoring areas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {areas.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No areas configured. Create your first area to start monitoring businesses.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Businesses</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {areas.map((area) => (
                  <TableRow key={area.id}>
                    <TableCell className="font-medium">{area.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {area.description || "No description"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Building2 className="h-4 w-4" />
                        {area._count.businesses}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={area.isActive ? "default" : "secondary"}>
                        {area.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(area.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(area)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDelete(area)}
                            disabled={area._count.businesses > 0}
                            className="text-red-600"
                          >
                            <Trash className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingArea ? "Edit Area" : "Create New Area"}
            </DialogTitle>
            <DialogDescription>
              {editingArea 
                ? "Update the area information below." 
                : "Add a new geographical area for business monitoring."
              }
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Area Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Sleman, Yogyakarta"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Optional description of the area"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="coordinates">Coordinates (GeoJSON)</Label>
              <Textarea
                id="coordinates"
                value={formData.coordinates}
                onChange={(e) => setFormData(prev => ({ ...prev, coordinates: e.target.value }))}
                placeholder='{"type": "Polygon", "coordinates": [...]}'
                rows={4}
              />
              <p className="text-sm text-muted-foreground">
                Optional GeoJSON polygon defining the area boundaries
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
              <Label htmlFor="isActive">Active</Label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingArea ? "Update" : "Create"} Area
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
