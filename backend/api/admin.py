from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Post, Comment

class CustomUserAdmin(UserAdmin):
    model = User
    list_display = ['username', 'email', 'handle', 'is_staff']
    fieldsets = UserAdmin.fieldsets + (
        (None, {'fields': ('handle', 'avatar', 'bio', 'followers')}),
    )

class PostAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'content', 'created_at']
    list_filter = ['created_at', 'user']
    search_fields = ['content', 'user__username']

class CommentAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'post', 'created_at']
    list_filter = ['created_at']
    search_fields = ['content', 'user__username']

admin.site.register(User, CustomUserAdmin)
admin.site.register(Post, PostAdmin)
admin.site.register(Comment, CommentAdmin)
