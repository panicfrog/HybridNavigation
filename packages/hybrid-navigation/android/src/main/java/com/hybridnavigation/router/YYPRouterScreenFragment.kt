package com.hybridnavigation.router

import android.content.Context
import android.graphics.Color
import android.os.Bundle
import android.util.Log
import android.view.LayoutInflater
import android.view.animation.Animation
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.fragment.app.Fragment
import com.hybridnavigation.fabric.HybridScreenView

private const val TAG = "YYPNavFragment"

/**
 * 路由栈的单个节点，对应 iOS 里「以 RN/native 视图为 rootView 的 UIViewController」。
 *
 * - screen view 由 Fragment 的 wrapper 承载（Fabric 仍持有所有权，tag 不变）；
 * - Fragment 生命周期回调 → HybridScreenView 的 emit*（RN 页面才会转发给 JS）；
 * - onDestroy（被 pop）→ emitNativeDismiss，让 JS 按 routeID 精确移除对应实例。
 *
 * 顶部导航栏（对齐 iOS UINavigationBar）：
 * - 非根页面（push 进栈的）显示 header：返回按钮 + 标题；
 * - 根页面（setRoot）不显示，与 iOS Root 无返回按钮一致；
 * - 返回按钮走 YYPRouter.popRoute()（pending/转场中有保护），而不是直接操作 FragmentManager。
 */
class YYPRouterScreenFragment(
    private val screenView: View,
    val routeID: String?,
    val routePath: String,
    private val showHeader: Boolean,
    private val headerTitle: String?,
    private val onNativeDismiss: (YYPRouterScreenFragment) -> Unit,
) : Fragment() {

    private var wrapper: FrameLayout? = null

    val hybridScreen: HybridScreenView?
        get() = screenView as? HybridScreenView

    /**
     * 转场完成时机（对齐 iOS transitionCoordinator）：
     * Fragment 的 onResume 在事务执行时就触发（动画开始前 ~20ms），不能作为转场结束信号，
     * 否则 push 的 Promise 提前 resolve、转场动画期间的返回拦截窗口也过短。
     * 这里在入场动画（push 的 slide_in_right / pop 时露出页的 slide_in_left）结束时通知 Router。
     *
     * 注意：Fragment.onCreateAnimation 默认返回 null —— 事务的 setCustomAnimations 由
     * FragmentManager 内部加载播放，不经过此回调。要拿到动画结束时机，必须自己加载同一资源
     * 并返回（返回非 null 时 FragmentManager 会改用它），挂上 listener。
     */
    override fun onCreateAnimation(transit: Int, enter: Boolean, animRes: Int): Animation? {
        val fromSuper = super.onCreateAnimation(transit, enter, animRes)
        if (!enter || animRes == 0) return fromSuper
        val anim = fromSuper ?: android.view.animation.AnimationUtils.loadAnimation(context, animRes)
        anim.setAnimationListener(object : Animation.AnimationListener {
            override fun onAnimationStart(animation: Animation?) {}
            override fun onAnimationRepeat(animation: Animation?) {}
            override fun onAnimationEnd(animation: Animation?) {
                Log.d(TAG, "enter animation end path=$routePath")
                YYPRouter.onScreenFragmentAnimationEnded(this@YYPRouterScreenFragment)
            }
        })
        return anim
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?,
    ): View {
        Log.d(TAG, "onCreateView path=$routePath id=$routeID screen=${screenView.javaClass.simpleName}")
        val host = FrameLayout(requireContext())
        // Android 15+ 强制 edge-to-edge，adjustResize 不再收缩窗口。
        // 这里手动把 IME inset 转成 wrapper 的 bottom padding：内容区真实收缩 →
        // HybridScreenView.onLayout 上报新尺寸 → Yoga setSize → KeyboardAvoidingView 正常避让。
        // header（状态栏）已在上游消费，此处 bars.bottom 为手势条/导航栏高度，一并垫掉贴底安全区。
        ViewCompat.setOnApplyWindowInsetsListener(host) { v, insets ->
            val imeBottom = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom
            val barsBottom = insets.getInsets(WindowInsetsCompat.Type.systemBars()).bottom
            val bottom = maxOf(imeBottom, barsBottom)
            if (v.paddingBottom != bottom) {
                v.setPadding(v.paddingLeft, v.paddingTop, v.paddingRight, bottom)
            }
            insets
        }
        wrapper = host
        (screenView.parent as? ViewGroup)?.removeView(screenView)
        host.addView(
            screenView,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT,
            ),
        )
        if (!showHeader) return host

        val column = LinearLayout(requireContext()).apply {
            orientation = LinearLayout.VERTICAL
            addView(
                buildHeader(requireContext()),
                LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                ),
            )
            addView(
                host,
                LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    0,
                    1f,
                ),
            )
        }
        return column
    }

    /** 顶部导航栏：返回按钮（走 YYPRouter.popRoute）+ 居中标题。 */
    private fun buildHeader(context: Context): View {
        val density = resources.displayMetrics.density
        val heightPx = (56 * density).toInt()
        val hPad = (16 * density).toInt()
        return LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER_VERTICAL
            setBackgroundColor(Color.parseColor("#F2F2F7"))

            addView(
                TextView(context).apply {
                    text = "返回"
                    textSize = 17f
                    setTextColor(Color.parseColor("#007AFF"))
                    setPadding(hPad, heightPx / 4, hPad, heightPx / 4)
                    isClickable = true
                    setOnClickListener {
                        // 与 iOS navigationBar(_:shouldPop:) 对齐：pending/转场中拒绝
                        if (YYPRouter.hasPendingOperations()) return@setOnClickListener
                        YYPRouter.popRoute()
                    }
                },
                LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    LinearLayout.LayoutParams.MATCH_PARENT,
                ),
            )
            addView(
                TextView(context).apply {
                    text = headerTitle ?: routePath
                    textSize = 17f
                    setTextColor(Color.BLACK)
                    maxLines = 1
                },
                LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
                    weight = 1f
                    gravity = android.view.Gravity.CENTER
                },
            )
            // 占位：让标题视觉居中（补偿左侧返回按钮宽度）
            addView(
                View(context),
                LinearLayout.LayoutParams(2 * hPad, LinearLayout.LayoutParams.MATCH_PARENT),
            )

            // 状态栏 inset（edge-to-edge 下 header 顶到状态栏）。
            // 只清掉自己用 padding 处理掉的 systemBars().top，其余类型（含 IME）原样往下传，
            // 不能 return CONSUMED —— 那会把键盘等所有其它 inset 一并吞掉，页面里的 TextInput 收不到。
            ViewCompat.setOnApplyWindowInsetsListener(this) { v, insets ->
                val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
                v.setPadding(v.paddingLeft, bars.top, v.paddingRight, v.paddingBottom)
                WindowInsetsCompat.Builder(insets)
                    .setInsets(
                        WindowInsetsCompat.Type.systemBars(),
                        androidx.core.graphics.Insets.of(bars.left, 0, bars.right, bars.bottom),
                    )
                    .build()
            }
        }
    }

    override fun onStart() {
        super.onStart()
        Log.d(TAG, "onStart path=$routePath")
        hybridScreen?.emitWillAppear()
    }

    override fun onResume() {
        super.onResume()
        Log.d(
            TAG,
            "onResume path=$routePath screenBounds=" +
                "${screenView.left},${screenView.top}-${screenView.right},${screenView.bottom} " +
                "screenChildren=${(screenView as? ViewGroup)?.childCount}",
        )
        hybridScreen?.emitDidAppear()
        YYPRouter.onScreenFragmentAppeared(this)
    }

    override fun onPause() {
        super.onPause()
        Log.d(TAG, "onPause path=$routePath")
        hybridScreen?.emitWillDisappear()
    }

    override fun onStop() {
        super.onStop()
        Log.d(TAG, "onStop path=$routePath")
        hybridScreen?.emitDidDisappear()
    }

    override fun onDestroyView() {
        Log.d(TAG, "onDestroyView path=$routePath")
        wrapper?.removeView(screenView)
        wrapper = null
        super.onDestroyView()
    }

    override fun onDestroy() {
        super.onDestroy()
        Log.d(TAG, "onDestroy path=$routePath")
        hybridScreen?.emitNativeDismiss()
        onNativeDismiss(this)
    }
}
