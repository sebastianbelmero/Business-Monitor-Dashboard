import { db } from "@/lib/db"

export interface NotificationData {
  title: string
  message: string
  type: "NEW_BUSINESS" | "REVIEW_SPIKE" | "STATUS_CHANGE" | "SYSTEM"
  metadata?: any
}

export class NotificationService {
  static async createNotification(userId: string, data: NotificationData) {
    try {
      const notification = await db.notification.create({
        data: {
          title: data.title,
          message: data.message,
          type: data.type,
          metadata: data.metadata ? JSON.stringify(data.metadata) : null,
          userId
        }
      })

      return notification
    } catch (error) {
      console.error("Error creating notification:", error)
      throw error
    }
  }

  static async notifyNewBusiness(businessName: string, area: string, category: string, userId: string) {
    return this.createNotification(userId, {
      title: "New Business Detected",
      message: `A new ${category.toLowerCase()} "${businessName}" has been detected in ${area}.`,
      type: "NEW_BUSINESS",
      metadata: {
        businessName,
        area,
        category,
        action: "view_business"
      }
    })
  }

  static async notifyReviewSpike(businessName: string, reviewCount: number, userId: string) {
    return this.createNotification(userId, {
      title: "Review Spike Detected",
      message: `${businessName} has received ${reviewCount} new reviews in the last 30 days.`,
      type: "REVIEW_SPIKE",
      metadata: {
        businessName,
        reviewCount,
        action: "view_business"
      }
    })
  }

  static async notifyStatusChange(businessName: string, oldStatus: string, newStatus: string, userId: string) {
    return this.createNotification(userId, {
      title: "Business Status Changed",
      message: `${businessName} status changed from ${oldStatus} to ${newStatus}.`,
      type: "STATUS_CHANGE",
      metadata: {
        businessName,
        oldStatus,
        newStatus,
        action: "view_business"
      }
    })
  }

  static async notifySystem(message: string, userId?: string) {
    // If no userId provided, send to all admin users
    if (!userId) {
      const adminUsers = await db.user.findMany({
        where: { role: "ADMIN" }
      })

      const notifications = await Promise.all(
        adminUsers.map(user => 
          this.createNotification(user.id, {
            title: "System Notification",
            message,
            type: "SYSTEM"
          })
        )
      )

      return notifications
    }

    return this.createNotification(userId, {
      title: "System Notification",
      message,
      type: "SYSTEM"
    })
  }

  static async getUnreadCount(userId: string) {
    try {
      const count = await db.notification.count({
        where: {
          userId,
          isRead: false
        }
      })

      return count
    } catch (error) {
      console.error("Error getting unread count:", error)
      return 0
    }
  }

  static async markAsRead(notificationIds: string[], userId: string) {
    try {
      await db.notification.updateMany({
        where: {
          id: {
            in: notificationIds
          },
          userId
        },
        data: {
          isRead: true
        }
      })

      return true
    } catch (error) {
      console.error("Error marking notifications as read:", error)
      return false
    }
  }

  static async markAllAsRead(userId: string) {
    try {
      await db.notification.updateMany({
        where: {
          userId,
          isRead: false
        },
        data: {
          isRead: true
        }
      })

      return true
    } catch (error) {
      console.error("Error marking all notifications as read:", error)
      return false
    }
  }
}