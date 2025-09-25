"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Settings, 
  User, 
  Bell, 
  Shield, 
  Database,
  Globe,
  Key,
  Save,
  RefreshCw
} from "lucide-react"
import { toast } from "sonner"

interface UserSettings {
  name: string
  email: string
  notifications: {
    email: boolean
    push: boolean
    newBusiness: boolean
    reviewSpike: boolean
    statusChange: boolean
  }
  display: {
    theme: string
    language: string
    timezone: string
  }
}

interface SystemSettings {
  googlePlacesApiKey: string
  googleMapsApiKey: string
  updateInterval: number
  maxBusinessesPerArea: number
  autoUpdateEnabled: boolean
}

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userSettings, setUserSettings] = useState<UserSettings>({
    name: "",
    email: "",
    notifications: {
      email: true,
      push: true,
      newBusiness: true,
      reviewSpike: true,
      statusChange: true
    },
    display: {
      theme: "system",
      language: "en",
      timezone: "Asia/Jakarta"
    }
  })
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    googlePlacesApiKey: "",
    googleMapsApiKey: "",
    updateInterval: 24,
    maxBusinessesPerArea: 100,
    autoUpdateEnabled: true
  })

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchSettings()
    }
  }, [session])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      // Mock data - in a real app, this would fetch from API
      setUserSettings({
        name: session?.user?.name || "",
        email: session?.user?.email || "",
        notifications: {
          email: true,
          push: true,
          newBusiness: true,
          reviewSpike: true,
          statusChange: true
        },
        display: {
          theme: "system",
          language: "en",
          timezone: "Asia/Jakarta"
        }
      })

      setSystemSettings({
        googlePlacesApiKey: "•••••••••••••••••••••••••",
        googleMapsApiKey: "•••••••••••••••••••••••••",
        updateInterval: 24,
        maxBusinessesPerArea: 100,
        autoUpdateEnabled: true
      })
    } catch (error) {
      console.error("Error fetching settings:", error)
      toast.error("Failed to fetch settings")
    } finally {
      setLoading(false)
    }
  }

  const saveUserSettings = async () => {
    setSaving(true)
    try {
      // Mock API call - in a real app, this would save to backend
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast.success("User settings saved successfully")
    } catch (error) {
      console.error("Error saving user settings:", error)
      toast.error("Failed to save user settings")
    } finally {
      setSaving(false)
    }
  }

  const saveSystemSettings = async () => {
    setSaving(true)
    try {
      // Mock API call - in a real app, this would save to backend
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast.success("System settings saved successfully")
    } catch (error) {
      console.error("Error saving system settings:", error)
      toast.error("Failed to save system settings")
    } finally {
      setSaving(false)
    }
  }

  const testApiConnection = async (type: 'places' | 'maps') => {
    try {
      const response = await fetch(`/api/test-${type}-api`)
      if (response.ok) {
        toast.success(`${type === 'places' ? 'Google Places' : 'Google Maps'} API connection successful`)
      } else {
        toast.error(`${type === 'places' ? 'Google Places' : 'Google Maps'} API connection failed`)
      }
    } catch (error) {
      toast.error(`${type === 'places' ? 'Google Places' : 'Google Maps'} API connection failed`)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const isAdmin = session.user.role === "ADMIN"

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">
            Manage your account preferences and system configuration
          </p>
        </div>
        <Badge variant={isAdmin ? "default" : "secondary"}>
          {isAdmin ? "Administrator" : "User"}
        </Badge>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="display">Display</TabsTrigger>
          {isAdmin && <TabsTrigger value="system">System</TabsTrigger>}
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Information
              </CardTitle>
              <CardDescription>
                Update your personal information and account details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={userSettings.name}
                    onChange={(e) => setUserSettings({...userSettings, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={userSettings.email}
                    onChange={(e) => setUserSettings({...userSettings, email: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={saveUserSettings} disabled={saving}>
                  {saving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Configure how and when you receive notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch
                    checked={userSettings.notifications.email}
                    onCheckedChange={(checked) => 
                      setUserSettings({
                        ...userSettings, 
                        notifications: {...userSettings.notifications, email: checked}
                      })
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Push Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive push notifications in your browser
                    </p>
                  </div>
                  <Switch
                    checked={userSettings.notifications.push}
                    onCheckedChange={(checked) => 
                      setUserSettings({
                        ...userSettings, 
                        notifications: {...userSettings.notifications, push: checked}
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-medium">Notification Types</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>New Business Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified when new businesses are detected
                      </p>
                    </div>
                    <Switch
                      checked={userSettings.notifications.newBusiness}
                      onCheckedChange={(checked) => 
                        setUserSettings({
                          ...userSettings, 
                          notifications: {...userSettings.notifications, newBusiness: checked}
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Review Spike Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified when businesses receive unusual review activity
                      </p>
                    </div>
                    <Switch
                      checked={userSettings.notifications.reviewSpike}
                      onCheckedChange={(checked) => 
                        setUserSettings({
                          ...userSettings, 
                          notifications: {...userSettings.notifications, reviewSpike: checked}
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Status Change Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified when business statuses change
                      </p>
                    </div>
                    <Switch
                      checked={userSettings.notifications.statusChange}
                      onCheckedChange={(checked) => 
                        setUserSettings({
                          ...userSettings, 
                          notifications: {...userSettings.notifications, statusChange: checked}
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={saveUserSettings} disabled={saving}>
                  {saving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="display" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Display Preferences
              </CardTitle>
              <CardDescription>
                Customize the appearance and language of the application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Theme</Label>
                  <select 
                    value={userSettings.display.theme}
                    onChange={(e) => 
                      setUserSettings({
                        ...userSettings, 
                        display: {...userSettings.display, theme: e.target.value}
                      })
                    }
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="system">System</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Language</Label>
                  <select 
                    value={userSettings.display.language}
                    onChange={(e) => 
                      setUserSettings({
                        ...userSettings, 
                        display: {...userSettings.display, language: e.target.value}
                      })
                    }
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="en">English</option>
                    <option value="id">Bahasa Indonesia</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <select 
                    value={userSettings.display.timezone}
                    onChange={(e) => 
                      setUserSettings({
                        ...userSettings, 
                        display: {...userSettings.display, timezone: e.target.value}
                      })
                    }
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
                    <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
                    <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={saveUserSettings} disabled={saving}>
                  {saving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {isAdmin && (
          <TabsContent value="system" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  System Configuration
                </CardTitle>
                <CardDescription>
                  Configure system-wide settings and API integrations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">API Configuration</h4>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="places-api">Google Places API Key</Label>
                      <div className="flex gap-2">
                        <Input
                          id="places-api"
                          type="password"
                          value={systemSettings.googlePlacesApiKey}
                          onChange={(e) => 
                            setSystemSettings({...systemSettings, googlePlacesApiKey: e.target.value})
                          }
                        />
                        <Button 
                          variant="outline" 
                          onClick={() => testApiConnection('places')}
                        >
                          Test
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maps-api">Google Maps API Key</Label>
                      <div className="flex gap-2">
                        <Input
                          id="maps-api"
                          type="password"
                          value={systemSettings.googleMapsApiKey}
                          onChange={(e) => 
                            setSystemSettings({...systemSettings, googleMapsApiKey: e.target.value})
                          }
                        />
                        <Button 
                          variant="outline" 
                          onClick={() => testApiConnection('maps')}
                        >
                          Test
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="text-sm font-medium">Business Monitoring</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="update-interval">Update Interval (hours)</Label>
                      <Input
                        id="update-interval"
                        type="number"
                        value={systemSettings.updateInterval}
                        onChange={(e) => 
                          setSystemSettings({
                            ...systemSettings, 
                            updateInterval: parseInt(e.target.value) || 24
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="max-businesses">Max Businesses per Area</Label>
                      <Input
                        id="max-businesses"
                        type="number"
                        value={systemSettings.maxBusinessesPerArea}
                        onChange={(e) => 
                          setSystemSettings({
                            ...systemSettings, 
                            maxBusinessesPerArea: parseInt(e.target.value) || 100
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Auto Update Enabled</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically update business data
                      </p>
                    </div>
                    <Switch
                      checked={systemSettings.autoUpdateEnabled}
                      onCheckedChange={(checked) => 
                        setSystemSettings({...systemSettings, autoUpdateEnabled: checked})
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={saveSystemSettings} disabled={saving}>
                    {saving ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save System Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}