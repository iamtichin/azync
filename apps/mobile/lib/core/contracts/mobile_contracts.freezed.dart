// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'mobile_contracts.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$SafeBoundaryErrorResponse {

@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown) CanonicalErrorCode get errorCode; String get message; int get statusCode; bool get retryable; String? get requestId; String? get traceId;
/// Create a copy of SafeBoundaryErrorResponse
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$SafeBoundaryErrorResponseCopyWith<SafeBoundaryErrorResponse> get copyWith => _$SafeBoundaryErrorResponseCopyWithImpl<SafeBoundaryErrorResponse>(this as SafeBoundaryErrorResponse, _$identity);

  /// Serializes this SafeBoundaryErrorResponse to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as SafeBoundaryErrorResponse;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is SafeBoundaryErrorResponse&&(identical(other.errorCode, _this.errorCode) || other.errorCode == _this.errorCode)&&(identical(other.message, _this.message) || other.message == _this.message)&&(identical(other.statusCode, _this.statusCode) || other.statusCode == _this.statusCode)&&(identical(other.retryable, _this.retryable) || other.retryable == _this.retryable)&&(identical(other.requestId, _this.requestId) || other.requestId == _this.requestId)&&(identical(other.traceId, _this.traceId) || other.traceId == _this.traceId));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as SafeBoundaryErrorResponse;
  return Object.hash(runtimeType,_this.errorCode,_this.message,_this.statusCode,_this.retryable,_this.requestId,_this.traceId);
}

@override
String toString() {
  final _this = this as SafeBoundaryErrorResponse;
  return 'SafeBoundaryErrorResponse(errorCode: ${_this.errorCode}, message: ${_this.message}, statusCode: ${_this.statusCode}, retryable: ${_this.retryable}, requestId: ${_this.requestId}, traceId: ${_this.traceId})';
}


}

/// @nodoc
abstract mixin class $SafeBoundaryErrorResponseCopyWith<$Res>  {
  factory $SafeBoundaryErrorResponseCopyWith(SafeBoundaryErrorResponse value, $Res Function(SafeBoundaryErrorResponse) _then) = _$SafeBoundaryErrorResponseCopyWithImpl;
@useResult
$Res call({
@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown) CanonicalErrorCode errorCode, String message, int statusCode, bool retryable, String? requestId, String? traceId
});




}
/// @nodoc
class _$SafeBoundaryErrorResponseCopyWithImpl<$Res>
    implements $SafeBoundaryErrorResponseCopyWith<$Res> {
  _$SafeBoundaryErrorResponseCopyWithImpl(this._self, this._then);

  final SafeBoundaryErrorResponse _self;
  final $Res Function(SafeBoundaryErrorResponse) _then;

/// Create a copy of SafeBoundaryErrorResponse
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? errorCode = null,Object? message = null,Object? statusCode = null,Object? retryable = null,Object? requestId = freezed,Object? traceId = freezed,}) {
  return _then(SafeBoundaryErrorResponse(
errorCode: null == errorCode ? _self.errorCode : errorCode // ignore: cast_nullable_to_non_nullable
as CanonicalErrorCode,message: null == message ? _self.message : message // ignore: cast_nullable_to_non_nullable
as String,statusCode: null == statusCode ? _self.statusCode : statusCode // ignore: cast_nullable_to_non_nullable
as int,retryable: null == retryable ? _self.retryable : retryable // ignore: cast_nullable_to_non_nullable
as bool,requestId: freezed == requestId ? _self.requestId : requestId // ignore: cast_nullable_to_non_nullable
as String?,traceId: freezed == traceId ? _self.traceId : traceId // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [SafeBoundaryErrorResponse].
extension SafeBoundaryErrorResponsePatterns on SafeBoundaryErrorResponse {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _SafeBoundaryErrorResponse value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _SafeBoundaryErrorResponse value)  $default,){
final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _SafeBoundaryErrorResponse value)?  $default,){
final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function(@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown)  CanonicalErrorCode errorCode,  String message,  int statusCode,  bool retryable,  String? requestId,  String? traceId)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse() when $default != null:
return $default(_that.errorCode,_that.message,_that.statusCode,_that.retryable,_that.requestId,_that.traceId);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function(@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown)  CanonicalErrorCode errorCode,  String message,  int statusCode,  bool retryable,  String? requestId,  String? traceId)  $default,) {final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse():
return $default(_that.errorCode,_that.message,_that.statusCode,_that.retryable,_that.requestId,_that.traceId);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function(@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown)  CanonicalErrorCode errorCode,  String message,  int statusCode,  bool retryable,  String? requestId,  String? traceId)?  $default,) {final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse() when $default != null:
return $default(_that.errorCode,_that.message,_that.statusCode,_that.retryable,_that.requestId,_that.traceId);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _SafeBoundaryErrorResponse implements SafeBoundaryErrorResponse {
  const _SafeBoundaryErrorResponse({@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown) required this.errorCode, required this.message, required this.statusCode, required this.retryable, this.requestId, this.traceId});
  factory _SafeBoundaryErrorResponse.fromJson(Map<String, dynamic> json) => _$SafeBoundaryErrorResponseFromJson(json);

@override@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown) final  CanonicalErrorCode errorCode;
@override final  String message;
@override final  int statusCode;
@override final  bool retryable;
@override final  String? requestId;
@override final  String? traceId;

/// Create a copy of SafeBoundaryErrorResponse
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$SafeBoundaryErrorResponseCopyWith<_SafeBoundaryErrorResponse> get copyWith => __$SafeBoundaryErrorResponseCopyWithImpl<_SafeBoundaryErrorResponse>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$SafeBoundaryErrorResponseToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _SafeBoundaryErrorResponse&&(identical(other.errorCode, errorCode) || other.errorCode == errorCode)&&(identical(other.message, message) || other.message == message)&&(identical(other.statusCode, statusCode) || other.statusCode == statusCode)&&(identical(other.retryable, retryable) || other.retryable == retryable)&&(identical(other.requestId, requestId) || other.requestId == requestId)&&(identical(other.traceId, traceId) || other.traceId == traceId));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,errorCode,message,statusCode,retryable,requestId,traceId);
}

@override
String toString() {
    return 'SafeBoundaryErrorResponse(errorCode: $errorCode, message: $message, statusCode: $statusCode, retryable: $retryable, requestId: $requestId, traceId: $traceId)';
}


}

/// @nodoc
abstract mixin class _$SafeBoundaryErrorResponseCopyWith<$Res> implements $SafeBoundaryErrorResponseCopyWith<$Res> {
  factory _$SafeBoundaryErrorResponseCopyWith(_SafeBoundaryErrorResponse value, $Res Function(_SafeBoundaryErrorResponse) _then) = __$SafeBoundaryErrorResponseCopyWithImpl;
@override @useResult
$Res call({
@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown) CanonicalErrorCode errorCode, String message, int statusCode, bool retryable, String? requestId, String? traceId
});




}
/// @nodoc
class __$SafeBoundaryErrorResponseCopyWithImpl<$Res>
    implements _$SafeBoundaryErrorResponseCopyWith<$Res> {
  __$SafeBoundaryErrorResponseCopyWithImpl(this._self, this._then);

  final _SafeBoundaryErrorResponse _self;
  final $Res Function(_SafeBoundaryErrorResponse) _then;

/// Create a copy of SafeBoundaryErrorResponse
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? errorCode = null,Object? message = null,Object? statusCode = null,Object? retryable = null,Object? requestId = freezed,Object? traceId = freezed,}) {
  return _then(_SafeBoundaryErrorResponse(
errorCode: null == errorCode ? _self.errorCode : errorCode // ignore: cast_nullable_to_non_nullable
as CanonicalErrorCode,message: null == message ? _self.message : message // ignore: cast_nullable_to_non_nullable
as String,statusCode: null == statusCode ? _self.statusCode : statusCode // ignore: cast_nullable_to_non_nullable
as int,retryable: null == retryable ? _self.retryable : retryable // ignore: cast_nullable_to_non_nullable
as bool,requestId: freezed == requestId ? _self.requestId : requestId // ignore: cast_nullable_to_non_nullable
as String?,traceId: freezed == traceId ? _self.traceId : traceId // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$AdaptiveFormField {

 String get fieldId;@JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown) AdaptiveFormFieldType get type; String get label; bool get required; List<String>? get options; int? get minLength; int? get maxLength; num? get min; num? get max; bool? get skippable; String? get factKey;
/// Create a copy of AdaptiveFormField
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AdaptiveFormFieldCopyWith<AdaptiveFormField> get copyWith => _$AdaptiveFormFieldCopyWithImpl<AdaptiveFormField>(this as AdaptiveFormField, _$identity);

  /// Serializes this AdaptiveFormField to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AdaptiveFormField;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AdaptiveFormField&&(identical(other.fieldId, _this.fieldId) || other.fieldId == _this.fieldId)&&(identical(other.type, _this.type) || other.type == _this.type)&&(identical(other.label, _this.label) || other.label == _this.label)&&(identical(other.required, _this.required) || other.required == _this.required)&&const DeepCollectionEquality().equals(other.options, _this.options)&&(identical(other.minLength, _this.minLength) || other.minLength == _this.minLength)&&(identical(other.maxLength, _this.maxLength) || other.maxLength == _this.maxLength)&&(identical(other.min, _this.min) || other.min == _this.min)&&(identical(other.max, _this.max) || other.max == _this.max)&&(identical(other.skippable, _this.skippable) || other.skippable == _this.skippable)&&(identical(other.factKey, _this.factKey) || other.factKey == _this.factKey));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AdaptiveFormField;
  return Object.hash(runtimeType,_this.fieldId,_this.type,_this.label,_this.required,const DeepCollectionEquality().hash(_this.options),_this.minLength,_this.maxLength,_this.min,_this.max,_this.skippable,_this.factKey);
}

@override
String toString() {
  final _this = this as AdaptiveFormField;
  return 'AdaptiveFormField(fieldId: ${_this.fieldId}, type: ${_this.type}, label: ${_this.label}, required: ${_this.required}, options: ${_this.options}, minLength: ${_this.minLength}, maxLength: ${_this.maxLength}, min: ${_this.min}, max: ${_this.max}, skippable: ${_this.skippable}, factKey: ${_this.factKey})';
}


}

/// @nodoc
abstract mixin class $AdaptiveFormFieldCopyWith<$Res>  {
  factory $AdaptiveFormFieldCopyWith(AdaptiveFormField value, $Res Function(AdaptiveFormField) _then) = _$AdaptiveFormFieldCopyWithImpl;
@useResult
$Res call({
 String fieldId,@JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown) AdaptiveFormFieldType type, String label, bool required, List<String>? options, int? minLength, int? maxLength, num? min, num? max, bool? skippable, String? factKey
});




}
/// @nodoc
class _$AdaptiveFormFieldCopyWithImpl<$Res>
    implements $AdaptiveFormFieldCopyWith<$Res> {
  _$AdaptiveFormFieldCopyWithImpl(this._self, this._then);

  final AdaptiveFormField _self;
  final $Res Function(AdaptiveFormField) _then;

/// Create a copy of AdaptiveFormField
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? fieldId = null,Object? type = null,Object? label = null,Object? required = null,Object? options = freezed,Object? minLength = freezed,Object? maxLength = freezed,Object? min = freezed,Object? max = freezed,Object? skippable = freezed,Object? factKey = freezed,}) {
  return _then(AdaptiveFormField(
fieldId: null == fieldId ? _self.fieldId : fieldId // ignore: cast_nullable_to_non_nullable
as String,type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as AdaptiveFormFieldType,label: null == label ? _self.label : label // ignore: cast_nullable_to_non_nullable
as String,required: null == required ? _self.required : required // ignore: cast_nullable_to_non_nullable
as bool,options: freezed == options ? _self.options : options // ignore: cast_nullable_to_non_nullable
as List<String>?,minLength: freezed == minLength ? _self.minLength : minLength // ignore: cast_nullable_to_non_nullable
as int?,maxLength: freezed == maxLength ? _self.maxLength : maxLength // ignore: cast_nullable_to_non_nullable
as int?,min: freezed == min ? _self.min : min // ignore: cast_nullable_to_non_nullable
as num?,max: freezed == max ? _self.max : max // ignore: cast_nullable_to_non_nullable
as num?,skippable: freezed == skippable ? _self.skippable : skippable // ignore: cast_nullable_to_non_nullable
as bool?,factKey: freezed == factKey ? _self.factKey : factKey // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [AdaptiveFormField].
extension AdaptiveFormFieldPatterns on AdaptiveFormField {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AdaptiveFormField value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AdaptiveFormField() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AdaptiveFormField value)  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormField():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AdaptiveFormField value)?  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormField() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String fieldId, @JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown)  AdaptiveFormFieldType type,  String label,  bool required,  List<String>? options,  int? minLength,  int? maxLength,  num? min,  num? max,  bool? skippable,  String? factKey)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AdaptiveFormField() when $default != null:
return $default(_that.fieldId,_that.type,_that.label,_that.required,_that.options,_that.minLength,_that.maxLength,_that.min,_that.max,_that.skippable,_that.factKey);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String fieldId, @JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown)  AdaptiveFormFieldType type,  String label,  bool required,  List<String>? options,  int? minLength,  int? maxLength,  num? min,  num? max,  bool? skippable,  String? factKey)  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormField():
return $default(_that.fieldId,_that.type,_that.label,_that.required,_that.options,_that.minLength,_that.maxLength,_that.min,_that.max,_that.skippable,_that.factKey);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String fieldId, @JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown)  AdaptiveFormFieldType type,  String label,  bool required,  List<String>? options,  int? minLength,  int? maxLength,  num? min,  num? max,  bool? skippable,  String? factKey)?  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormField() when $default != null:
return $default(_that.fieldId,_that.type,_that.label,_that.required,_that.options,_that.minLength,_that.maxLength,_that.min,_that.max,_that.skippable,_that.factKey);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AdaptiveFormField implements AdaptiveFormField {
  const _AdaptiveFormField({required this.fieldId, @JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown) required this.type, required this.label, required this.required,  List<String>? options, this.minLength, this.maxLength, this.min, this.max, this.skippable, this.factKey}): _options = options;
  factory _AdaptiveFormField.fromJson(Map<String, dynamic> json) => _$AdaptiveFormFieldFromJson(json);

@override final  String fieldId;
@override@JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown) final  AdaptiveFormFieldType type;
@override final  String label;
@override final  bool required;
 final  List<String>? _options;
@override List<String>? get options {
  final value = _options;
  if (value == null) return null;
  if (_options is EqualUnmodifiableListView) return _options;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(value);
}

@override final  int? minLength;
@override final  int? maxLength;
@override final  num? min;
@override final  num? max;
@override final  bool? skippable;
@override final  String? factKey;

/// Create a copy of AdaptiveFormField
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AdaptiveFormFieldCopyWith<_AdaptiveFormField> get copyWith => __$AdaptiveFormFieldCopyWithImpl<_AdaptiveFormField>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AdaptiveFormFieldToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AdaptiveFormField&&(identical(other.fieldId, fieldId) || other.fieldId == fieldId)&&(identical(other.type, type) || other.type == type)&&(identical(other.label, label) || other.label == label)&&(identical(other.required, required) || other.required == required)&&const DeepCollectionEquality().equals(other.options, _options)&&(identical(other.minLength, minLength) || other.minLength == minLength)&&(identical(other.maxLength, maxLength) || other.maxLength == maxLength)&&(identical(other.min, min) || other.min == min)&&(identical(other.max, max) || other.max == max)&&(identical(other.skippable, skippable) || other.skippable == skippable)&&(identical(other.factKey, factKey) || other.factKey == factKey));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,fieldId,type,label,required,const DeepCollectionEquality().hash(_options),minLength,maxLength,min,max,skippable,factKey);
}

@override
String toString() {
    return 'AdaptiveFormField(fieldId: $fieldId, type: $type, label: $label, required: $required, options: $options, minLength: $minLength, maxLength: $maxLength, min: $min, max: $max, skippable: $skippable, factKey: $factKey)';
}


}

/// @nodoc
abstract mixin class _$AdaptiveFormFieldCopyWith<$Res> implements $AdaptiveFormFieldCopyWith<$Res> {
  factory _$AdaptiveFormFieldCopyWith(_AdaptiveFormField value, $Res Function(_AdaptiveFormField) _then) = __$AdaptiveFormFieldCopyWithImpl;
@override @useResult
$Res call({
 String fieldId,@JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown) AdaptiveFormFieldType type, String label, bool required, List<String>? options, int? minLength, int? maxLength, num? min, num? max, bool? skippable, String? factKey
});




}
/// @nodoc
class __$AdaptiveFormFieldCopyWithImpl<$Res>
    implements _$AdaptiveFormFieldCopyWith<$Res> {
  __$AdaptiveFormFieldCopyWithImpl(this._self, this._then);

  final _AdaptiveFormField _self;
  final $Res Function(_AdaptiveFormField) _then;

/// Create a copy of AdaptiveFormField
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? fieldId = null,Object? type = null,Object? label = null,Object? required = null,Object? options = freezed,Object? minLength = freezed,Object? maxLength = freezed,Object? min = freezed,Object? max = freezed,Object? skippable = freezed,Object? factKey = freezed,}) {
  return _then(_AdaptiveFormField(
fieldId: null == fieldId ? _self.fieldId : fieldId // ignore: cast_nullable_to_non_nullable
as String,type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as AdaptiveFormFieldType,label: null == label ? _self.label : label // ignore: cast_nullable_to_non_nullable
as String,required: null == required ? _self.required : required // ignore: cast_nullable_to_non_nullable
as bool,options: freezed == options ? _self._options : options // ignore: cast_nullable_to_non_nullable
as List<String>?,minLength: freezed == minLength ? _self.minLength : minLength // ignore: cast_nullable_to_non_nullable
as int?,maxLength: freezed == maxLength ? _self.maxLength : maxLength // ignore: cast_nullable_to_non_nullable
as int?,min: freezed == min ? _self.min : min // ignore: cast_nullable_to_non_nullable
as num?,max: freezed == max ? _self.max : max // ignore: cast_nullable_to_non_nullable
as num?,skippable: freezed == skippable ? _self.skippable : skippable // ignore: cast_nullable_to_non_nullable
as bool?,factKey: freezed == factKey ? _self.factKey : factKey // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$AdaptiveFormSchema {

 String get schemaVersion; String get formId; int get revision; String get title; List<AdaptiveFormField> get fields;
/// Create a copy of AdaptiveFormSchema
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AdaptiveFormSchemaCopyWith<AdaptiveFormSchema> get copyWith => _$AdaptiveFormSchemaCopyWithImpl<AdaptiveFormSchema>(this as AdaptiveFormSchema, _$identity);

  /// Serializes this AdaptiveFormSchema to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AdaptiveFormSchema;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AdaptiveFormSchema&&(identical(other.schemaVersion, _this.schemaVersion) || other.schemaVersion == _this.schemaVersion)&&(identical(other.formId, _this.formId) || other.formId == _this.formId)&&(identical(other.revision, _this.revision) || other.revision == _this.revision)&&(identical(other.title, _this.title) || other.title == _this.title)&&const DeepCollectionEquality().equals(other.fields, _this.fields));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AdaptiveFormSchema;
  return Object.hash(runtimeType,_this.schemaVersion,_this.formId,_this.revision,_this.title,const DeepCollectionEquality().hash(_this.fields));
}

@override
String toString() {
  final _this = this as AdaptiveFormSchema;
  return 'AdaptiveFormSchema(schemaVersion: ${_this.schemaVersion}, formId: ${_this.formId}, revision: ${_this.revision}, title: ${_this.title}, fields: ${_this.fields})';
}


}

/// @nodoc
abstract mixin class $AdaptiveFormSchemaCopyWith<$Res>  {
  factory $AdaptiveFormSchemaCopyWith(AdaptiveFormSchema value, $Res Function(AdaptiveFormSchema) _then) = _$AdaptiveFormSchemaCopyWithImpl;
@useResult
$Res call({
 String schemaVersion, String formId, int revision, String title, List<AdaptiveFormField> fields
});




}
/// @nodoc
class _$AdaptiveFormSchemaCopyWithImpl<$Res>
    implements $AdaptiveFormSchemaCopyWith<$Res> {
  _$AdaptiveFormSchemaCopyWithImpl(this._self, this._then);

  final AdaptiveFormSchema _self;
  final $Res Function(AdaptiveFormSchema) _then;

/// Create a copy of AdaptiveFormSchema
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? schemaVersion = null,Object? formId = null,Object? revision = null,Object? title = null,Object? fields = null,}) {
  return _then(AdaptiveFormSchema(
schemaVersion: null == schemaVersion ? _self.schemaVersion : schemaVersion // ignore: cast_nullable_to_non_nullable
as String,formId: null == formId ? _self.formId : formId // ignore: cast_nullable_to_non_nullable
as String,revision: null == revision ? _self.revision : revision // ignore: cast_nullable_to_non_nullable
as int,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,fields: null == fields ? _self.fields : fields // ignore: cast_nullable_to_non_nullable
as List<AdaptiveFormField>,
  ));
}

}


/// Adds pattern-matching-related methods to [AdaptiveFormSchema].
extension AdaptiveFormSchemaPatterns on AdaptiveFormSchema {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AdaptiveFormSchema value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AdaptiveFormSchema() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AdaptiveFormSchema value)  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormSchema():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AdaptiveFormSchema value)?  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormSchema() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String schemaVersion,  String formId,  int revision,  String title,  List<AdaptiveFormField> fields)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AdaptiveFormSchema() when $default != null:
return $default(_that.schemaVersion,_that.formId,_that.revision,_that.title,_that.fields);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String schemaVersion,  String formId,  int revision,  String title,  List<AdaptiveFormField> fields)  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormSchema():
return $default(_that.schemaVersion,_that.formId,_that.revision,_that.title,_that.fields);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String schemaVersion,  String formId,  int revision,  String title,  List<AdaptiveFormField> fields)?  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormSchema() when $default != null:
return $default(_that.schemaVersion,_that.formId,_that.revision,_that.title,_that.fields);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AdaptiveFormSchema implements AdaptiveFormSchema {
  const _AdaptiveFormSchema({required this.schemaVersion, required this.formId, required this.revision, required this.title, required  List<AdaptiveFormField> fields}): _fields = fields;
  factory _AdaptiveFormSchema.fromJson(Map<String, dynamic> json) => _$AdaptiveFormSchemaFromJson(json);

@override final  String schemaVersion;
@override final  String formId;
@override final  int revision;
@override final  String title;
 final  List<AdaptiveFormField> _fields;
@override List<AdaptiveFormField> get fields {
  if (_fields is EqualUnmodifiableListView) return _fields;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_fields);
}


/// Create a copy of AdaptiveFormSchema
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AdaptiveFormSchemaCopyWith<_AdaptiveFormSchema> get copyWith => __$AdaptiveFormSchemaCopyWithImpl<_AdaptiveFormSchema>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AdaptiveFormSchemaToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AdaptiveFormSchema&&(identical(other.schemaVersion, schemaVersion) || other.schemaVersion == schemaVersion)&&(identical(other.formId, formId) || other.formId == formId)&&(identical(other.revision, revision) || other.revision == revision)&&(identical(other.title, title) || other.title == title)&&const DeepCollectionEquality().equals(other.fields, _fields));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,schemaVersion,formId,revision,title,const DeepCollectionEquality().hash(_fields));
}

@override
String toString() {
    return 'AdaptiveFormSchema(schemaVersion: $schemaVersion, formId: $formId, revision: $revision, title: $title, fields: $fields)';
}


}

/// @nodoc
abstract mixin class _$AdaptiveFormSchemaCopyWith<$Res> implements $AdaptiveFormSchemaCopyWith<$Res> {
  factory _$AdaptiveFormSchemaCopyWith(_AdaptiveFormSchema value, $Res Function(_AdaptiveFormSchema) _then) = __$AdaptiveFormSchemaCopyWithImpl;
@override @useResult
$Res call({
 String schemaVersion, String formId, int revision, String title, List<AdaptiveFormField> fields
});




}
/// @nodoc
class __$AdaptiveFormSchemaCopyWithImpl<$Res>
    implements _$AdaptiveFormSchemaCopyWith<$Res> {
  __$AdaptiveFormSchemaCopyWithImpl(this._self, this._then);

  final _AdaptiveFormSchema _self;
  final $Res Function(_AdaptiveFormSchema) _then;

/// Create a copy of AdaptiveFormSchema
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? schemaVersion = null,Object? formId = null,Object? revision = null,Object? title = null,Object? fields = null,}) {
  return _then(_AdaptiveFormSchema(
schemaVersion: null == schemaVersion ? _self.schemaVersion : schemaVersion // ignore: cast_nullable_to_non_nullable
as String,formId: null == formId ? _self.formId : formId // ignore: cast_nullable_to_non_nullable
as String,revision: null == revision ? _self.revision : revision // ignore: cast_nullable_to_non_nullable
as int,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,fields: null == fields ? _self._fields : fields // ignore: cast_nullable_to_non_nullable
as List<AdaptiveFormField>,
  ));
}


}


/// @nodoc
mixin _$AdaptiveFormSubmission {

 String get formId; int get expectedRevision; int get expectedProfileVersion; int? get expectedApprovalVersion; int? get expectedConsentVersion; AdaptiveFormAction get action; Map<String, dynamic> get answers; List<String> get skippedFieldIds;
/// Create a copy of AdaptiveFormSubmission
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AdaptiveFormSubmissionCopyWith<AdaptiveFormSubmission> get copyWith => _$AdaptiveFormSubmissionCopyWithImpl<AdaptiveFormSubmission>(this as AdaptiveFormSubmission, _$identity);

  /// Serializes this AdaptiveFormSubmission to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AdaptiveFormSubmission;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AdaptiveFormSubmission&&(identical(other.formId, _this.formId) || other.formId == _this.formId)&&(identical(other.expectedRevision, _this.expectedRevision) || other.expectedRevision == _this.expectedRevision)&&(identical(other.expectedProfileVersion, _this.expectedProfileVersion) || other.expectedProfileVersion == _this.expectedProfileVersion)&&(identical(other.expectedApprovalVersion, _this.expectedApprovalVersion) || other.expectedApprovalVersion == _this.expectedApprovalVersion)&&(identical(other.expectedConsentVersion, _this.expectedConsentVersion) || other.expectedConsentVersion == _this.expectedConsentVersion)&&(identical(other.action, _this.action) || other.action == _this.action)&&const DeepCollectionEquality().equals(other.answers, _this.answers)&&const DeepCollectionEquality().equals(other.skippedFieldIds, _this.skippedFieldIds));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AdaptiveFormSubmission;
  return Object.hash(runtimeType,_this.formId,_this.expectedRevision,_this.expectedProfileVersion,_this.expectedApprovalVersion,_this.expectedConsentVersion,_this.action,const DeepCollectionEquality().hash(_this.answers),const DeepCollectionEquality().hash(_this.skippedFieldIds));
}

@override
String toString() {
  final _this = this as AdaptiveFormSubmission;
  return 'AdaptiveFormSubmission(formId: ${_this.formId}, expectedRevision: ${_this.expectedRevision}, expectedProfileVersion: ${_this.expectedProfileVersion}, expectedApprovalVersion: ${_this.expectedApprovalVersion}, expectedConsentVersion: ${_this.expectedConsentVersion}, action: ${_this.action}, answers: ${_this.answers}, skippedFieldIds: ${_this.skippedFieldIds})';
}


}

/// @nodoc
abstract mixin class $AdaptiveFormSubmissionCopyWith<$Res>  {
  factory $AdaptiveFormSubmissionCopyWith(AdaptiveFormSubmission value, $Res Function(AdaptiveFormSubmission) _then) = _$AdaptiveFormSubmissionCopyWithImpl;
@useResult
$Res call({
 String formId, int expectedRevision, int expectedProfileVersion, int? expectedApprovalVersion, int? expectedConsentVersion, AdaptiveFormAction action, Map<String, dynamic> answers, List<String> skippedFieldIds
});




}
/// @nodoc
class _$AdaptiveFormSubmissionCopyWithImpl<$Res>
    implements $AdaptiveFormSubmissionCopyWith<$Res> {
  _$AdaptiveFormSubmissionCopyWithImpl(this._self, this._then);

  final AdaptiveFormSubmission _self;
  final $Res Function(AdaptiveFormSubmission) _then;

/// Create a copy of AdaptiveFormSubmission
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? formId = null,Object? expectedRevision = null,Object? expectedProfileVersion = null,Object? expectedApprovalVersion = freezed,Object? expectedConsentVersion = freezed,Object? action = null,Object? answers = null,Object? skippedFieldIds = null,}) {
  return _then(AdaptiveFormSubmission(
formId: null == formId ? _self.formId : formId // ignore: cast_nullable_to_non_nullable
as String,expectedRevision: null == expectedRevision ? _self.expectedRevision : expectedRevision // ignore: cast_nullable_to_non_nullable
as int,expectedProfileVersion: null == expectedProfileVersion ? _self.expectedProfileVersion : expectedProfileVersion // ignore: cast_nullable_to_non_nullable
as int,expectedApprovalVersion: freezed == expectedApprovalVersion ? _self.expectedApprovalVersion : expectedApprovalVersion // ignore: cast_nullable_to_non_nullable
as int?,expectedConsentVersion: freezed == expectedConsentVersion ? _self.expectedConsentVersion : expectedConsentVersion // ignore: cast_nullable_to_non_nullable
as int?,action: null == action ? _self.action : action // ignore: cast_nullable_to_non_nullable
as AdaptiveFormAction,answers: null == answers ? _self.answers : answers // ignore: cast_nullable_to_non_nullable
as Map<String, dynamic>,skippedFieldIds: null == skippedFieldIds ? _self.skippedFieldIds : skippedFieldIds // ignore: cast_nullable_to_non_nullable
as List<String>,
  ));
}

}


/// Adds pattern-matching-related methods to [AdaptiveFormSubmission].
extension AdaptiveFormSubmissionPatterns on AdaptiveFormSubmission {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AdaptiveFormSubmission value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AdaptiveFormSubmission() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AdaptiveFormSubmission value)  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormSubmission():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AdaptiveFormSubmission value)?  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormSubmission() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String formId,  int expectedRevision,  int expectedProfileVersion,  int? expectedApprovalVersion,  int? expectedConsentVersion,  AdaptiveFormAction action,  Map<String, dynamic> answers,  List<String> skippedFieldIds)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AdaptiveFormSubmission() when $default != null:
return $default(_that.formId,_that.expectedRevision,_that.expectedProfileVersion,_that.expectedApprovalVersion,_that.expectedConsentVersion,_that.action,_that.answers,_that.skippedFieldIds);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String formId,  int expectedRevision,  int expectedProfileVersion,  int? expectedApprovalVersion,  int? expectedConsentVersion,  AdaptiveFormAction action,  Map<String, dynamic> answers,  List<String> skippedFieldIds)  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormSubmission():
return $default(_that.formId,_that.expectedRevision,_that.expectedProfileVersion,_that.expectedApprovalVersion,_that.expectedConsentVersion,_that.action,_that.answers,_that.skippedFieldIds);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String formId,  int expectedRevision,  int expectedProfileVersion,  int? expectedApprovalVersion,  int? expectedConsentVersion,  AdaptiveFormAction action,  Map<String, dynamic> answers,  List<String> skippedFieldIds)?  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormSubmission() when $default != null:
return $default(_that.formId,_that.expectedRevision,_that.expectedProfileVersion,_that.expectedApprovalVersion,_that.expectedConsentVersion,_that.action,_that.answers,_that.skippedFieldIds);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AdaptiveFormSubmission implements AdaptiveFormSubmission {
  const _AdaptiveFormSubmission({required this.formId, required this.expectedRevision, required this.expectedProfileVersion, this.expectedApprovalVersion, this.expectedConsentVersion, required this.action,  Map<String, dynamic> answers = const <String, dynamic>{},  List<String> skippedFieldIds = const <String>[]}): _answers = answers,_skippedFieldIds = skippedFieldIds;
  factory _AdaptiveFormSubmission.fromJson(Map<String, dynamic> json) => _$AdaptiveFormSubmissionFromJson(json);

@override final  String formId;
@override final  int expectedRevision;
@override final  int expectedProfileVersion;
@override final  int? expectedApprovalVersion;
@override final  int? expectedConsentVersion;
@override final  AdaptiveFormAction action;
 final  Map<String, dynamic> _answers;
@override@JsonKey() Map<String, dynamic> get answers {
  if (_answers is EqualUnmodifiableMapView) return _answers;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableMapView(_answers);
}

 final  List<String> _skippedFieldIds;
@override@JsonKey() List<String> get skippedFieldIds {
  if (_skippedFieldIds is EqualUnmodifiableListView) return _skippedFieldIds;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_skippedFieldIds);
}


/// Create a copy of AdaptiveFormSubmission
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AdaptiveFormSubmissionCopyWith<_AdaptiveFormSubmission> get copyWith => __$AdaptiveFormSubmissionCopyWithImpl<_AdaptiveFormSubmission>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AdaptiveFormSubmissionToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AdaptiveFormSubmission&&(identical(other.formId, formId) || other.formId == formId)&&(identical(other.expectedRevision, expectedRevision) || other.expectedRevision == expectedRevision)&&(identical(other.expectedProfileVersion, expectedProfileVersion) || other.expectedProfileVersion == expectedProfileVersion)&&(identical(other.expectedApprovalVersion, expectedApprovalVersion) || other.expectedApprovalVersion == expectedApprovalVersion)&&(identical(other.expectedConsentVersion, expectedConsentVersion) || other.expectedConsentVersion == expectedConsentVersion)&&(identical(other.action, action) || other.action == action)&&const DeepCollectionEquality().equals(other.answers, _answers)&&const DeepCollectionEquality().equals(other.skippedFieldIds, _skippedFieldIds));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,formId,expectedRevision,expectedProfileVersion,expectedApprovalVersion,expectedConsentVersion,action,const DeepCollectionEquality().hash(_answers),const DeepCollectionEquality().hash(_skippedFieldIds));
}

@override
String toString() {
    return 'AdaptiveFormSubmission(formId: $formId, expectedRevision: $expectedRevision, expectedProfileVersion: $expectedProfileVersion, expectedApprovalVersion: $expectedApprovalVersion, expectedConsentVersion: $expectedConsentVersion, action: $action, answers: $answers, skippedFieldIds: $skippedFieldIds)';
}


}

/// @nodoc
abstract mixin class _$AdaptiveFormSubmissionCopyWith<$Res> implements $AdaptiveFormSubmissionCopyWith<$Res> {
  factory _$AdaptiveFormSubmissionCopyWith(_AdaptiveFormSubmission value, $Res Function(_AdaptiveFormSubmission) _then) = __$AdaptiveFormSubmissionCopyWithImpl;
@override @useResult
$Res call({
 String formId, int expectedRevision, int expectedProfileVersion, int? expectedApprovalVersion, int? expectedConsentVersion, AdaptiveFormAction action, Map<String, dynamic> answers, List<String> skippedFieldIds
});




}
/// @nodoc
class __$AdaptiveFormSubmissionCopyWithImpl<$Res>
    implements _$AdaptiveFormSubmissionCopyWith<$Res> {
  __$AdaptiveFormSubmissionCopyWithImpl(this._self, this._then);

  final _AdaptiveFormSubmission _self;
  final $Res Function(_AdaptiveFormSubmission) _then;

/// Create a copy of AdaptiveFormSubmission
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? formId = null,Object? expectedRevision = null,Object? expectedProfileVersion = null,Object? expectedApprovalVersion = freezed,Object? expectedConsentVersion = freezed,Object? action = null,Object? answers = null,Object? skippedFieldIds = null,}) {
  return _then(_AdaptiveFormSubmission(
formId: null == formId ? _self.formId : formId // ignore: cast_nullable_to_non_nullable
as String,expectedRevision: null == expectedRevision ? _self.expectedRevision : expectedRevision // ignore: cast_nullable_to_non_nullable
as int,expectedProfileVersion: null == expectedProfileVersion ? _self.expectedProfileVersion : expectedProfileVersion // ignore: cast_nullable_to_non_nullable
as int,expectedApprovalVersion: freezed == expectedApprovalVersion ? _self.expectedApprovalVersion : expectedApprovalVersion // ignore: cast_nullable_to_non_nullable
as int?,expectedConsentVersion: freezed == expectedConsentVersion ? _self.expectedConsentVersion : expectedConsentVersion // ignore: cast_nullable_to_non_nullable
as int?,action: null == action ? _self.action : action // ignore: cast_nullable_to_non_nullable
as AdaptiveFormAction,answers: null == answers ? _self._answers : answers // ignore: cast_nullable_to_non_nullable
as Map<String, dynamic>,skippedFieldIds: null == skippedFieldIds ? _self._skippedFieldIds : skippedFieldIds // ignore: cast_nullable_to_non_nullable
as List<String>,
  ));
}


}


/// @nodoc
mixin _$TaskSnapshot {

 String get taskId; String get accountId;@JsonKey(unknownEnumValue: OrchestrationTaskState.unknown) OrchestrationTaskState get state; int get revision; String? get summary; AdaptiveFormSchema? get activeForm;
/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$TaskSnapshotCopyWith<TaskSnapshot> get copyWith => _$TaskSnapshotCopyWithImpl<TaskSnapshot>(this as TaskSnapshot, _$identity);

  /// Serializes this TaskSnapshot to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as TaskSnapshot;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is TaskSnapshot&&(identical(other.taskId, _this.taskId) || other.taskId == _this.taskId)&&(identical(other.accountId, _this.accountId) || other.accountId == _this.accountId)&&(identical(other.state, _this.state) || other.state == _this.state)&&(identical(other.revision, _this.revision) || other.revision == _this.revision)&&(identical(other.summary, _this.summary) || other.summary == _this.summary)&&(identical(other.activeForm, _this.activeForm) || other.activeForm == _this.activeForm));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as TaskSnapshot;
  return Object.hash(runtimeType,_this.taskId,_this.accountId,_this.state,_this.revision,_this.summary,_this.activeForm);
}

@override
String toString() {
  final _this = this as TaskSnapshot;
  return 'TaskSnapshot(taskId: ${_this.taskId}, accountId: ${_this.accountId}, state: ${_this.state}, revision: ${_this.revision}, summary: ${_this.summary}, activeForm: ${_this.activeForm})';
}


}

/// @nodoc
abstract mixin class $TaskSnapshotCopyWith<$Res>  {
  factory $TaskSnapshotCopyWith(TaskSnapshot value, $Res Function(TaskSnapshot) _then) = _$TaskSnapshotCopyWithImpl;
@useResult
$Res call({
 String taskId, String accountId,@JsonKey(unknownEnumValue: OrchestrationTaskState.unknown) OrchestrationTaskState state, int revision, String? summary, AdaptiveFormSchema? activeForm
});


$AdaptiveFormSchemaCopyWith<$Res>? get activeForm;

}
/// @nodoc
class _$TaskSnapshotCopyWithImpl<$Res>
    implements $TaskSnapshotCopyWith<$Res> {
  _$TaskSnapshotCopyWithImpl(this._self, this._then);

  final TaskSnapshot _self;
  final $Res Function(TaskSnapshot) _then;

/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? taskId = null,Object? accountId = null,Object? state = null,Object? revision = null,Object? summary = freezed,Object? activeForm = freezed,}) {
  return _then(TaskSnapshot(
taskId: null == taskId ? _self.taskId : taskId // ignore: cast_nullable_to_non_nullable
as String,accountId: null == accountId ? _self.accountId : accountId // ignore: cast_nullable_to_non_nullable
as String,state: null == state ? _self.state : state // ignore: cast_nullable_to_non_nullable
as OrchestrationTaskState,revision: null == revision ? _self.revision : revision // ignore: cast_nullable_to_non_nullable
as int,summary: freezed == summary ? _self.summary : summary // ignore: cast_nullable_to_non_nullable
as String?,activeForm: freezed == activeForm ? _self.activeForm : activeForm // ignore: cast_nullable_to_non_nullable
as AdaptiveFormSchema?,
  ));
}
/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$AdaptiveFormSchemaCopyWith<$Res>? get activeForm {
    if (_self.activeForm == null) {
    return null;
  }

  return $AdaptiveFormSchemaCopyWith<$Res>(_self.activeForm!, (value) {
    return _then(_self.copyWith(activeForm: value));
  });
}
}


/// Adds pattern-matching-related methods to [TaskSnapshot].
extension TaskSnapshotPatterns on TaskSnapshot {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _TaskSnapshot value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _TaskSnapshot() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _TaskSnapshot value)  $default,){
final _that = this;
switch (_that) {
case _TaskSnapshot():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _TaskSnapshot value)?  $default,){
final _that = this;
switch (_that) {
case _TaskSnapshot() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String taskId,  String accountId, @JsonKey(unknownEnumValue: OrchestrationTaskState.unknown)  OrchestrationTaskState state,  int revision,  String? summary,  AdaptiveFormSchema? activeForm)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _TaskSnapshot() when $default != null:
return $default(_that.taskId,_that.accountId,_that.state,_that.revision,_that.summary,_that.activeForm);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String taskId,  String accountId, @JsonKey(unknownEnumValue: OrchestrationTaskState.unknown)  OrchestrationTaskState state,  int revision,  String? summary,  AdaptiveFormSchema? activeForm)  $default,) {final _that = this;
switch (_that) {
case _TaskSnapshot():
return $default(_that.taskId,_that.accountId,_that.state,_that.revision,_that.summary,_that.activeForm);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String taskId,  String accountId, @JsonKey(unknownEnumValue: OrchestrationTaskState.unknown)  OrchestrationTaskState state,  int revision,  String? summary,  AdaptiveFormSchema? activeForm)?  $default,) {final _that = this;
switch (_that) {
case _TaskSnapshot() when $default != null:
return $default(_that.taskId,_that.accountId,_that.state,_that.revision,_that.summary,_that.activeForm);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _TaskSnapshot implements TaskSnapshot {
  const _TaskSnapshot({required this.taskId, required this.accountId, @JsonKey(unknownEnumValue: OrchestrationTaskState.unknown) required this.state, required this.revision, this.summary, this.activeForm});
  factory _TaskSnapshot.fromJson(Map<String, dynamic> json) => _$TaskSnapshotFromJson(json);

@override final  String taskId;
@override final  String accountId;
@override@JsonKey(unknownEnumValue: OrchestrationTaskState.unknown) final  OrchestrationTaskState state;
@override final  int revision;
@override final  String? summary;
@override final  AdaptiveFormSchema? activeForm;

/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$TaskSnapshotCopyWith<_TaskSnapshot> get copyWith => __$TaskSnapshotCopyWithImpl<_TaskSnapshot>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$TaskSnapshotToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _TaskSnapshot&&(identical(other.taskId, taskId) || other.taskId == taskId)&&(identical(other.accountId, accountId) || other.accountId == accountId)&&(identical(other.state, state) || other.state == state)&&(identical(other.revision, revision) || other.revision == revision)&&(identical(other.summary, summary) || other.summary == summary)&&(identical(other.activeForm, activeForm) || other.activeForm == activeForm));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,taskId,accountId,state,revision,summary,activeForm);
}

@override
String toString() {
    return 'TaskSnapshot(taskId: $taskId, accountId: $accountId, state: $state, revision: $revision, summary: $summary, activeForm: $activeForm)';
}


}

/// @nodoc
abstract mixin class _$TaskSnapshotCopyWith<$Res> implements $TaskSnapshotCopyWith<$Res> {
  factory _$TaskSnapshotCopyWith(_TaskSnapshot value, $Res Function(_TaskSnapshot) _then) = __$TaskSnapshotCopyWithImpl;
@override @useResult
$Res call({
 String taskId, String accountId,@JsonKey(unknownEnumValue: OrchestrationTaskState.unknown) OrchestrationTaskState state, int revision, String? summary, AdaptiveFormSchema? activeForm
});


@override $AdaptiveFormSchemaCopyWith<$Res>? get activeForm;

}
/// @nodoc
class __$TaskSnapshotCopyWithImpl<$Res>
    implements _$TaskSnapshotCopyWith<$Res> {
  __$TaskSnapshotCopyWithImpl(this._self, this._then);

  final _TaskSnapshot _self;
  final $Res Function(_TaskSnapshot) _then;

/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? taskId = null,Object? accountId = null,Object? state = null,Object? revision = null,Object? summary = freezed,Object? activeForm = freezed,}) {
  return _then(_TaskSnapshot(
taskId: null == taskId ? _self.taskId : taskId // ignore: cast_nullable_to_non_nullable
as String,accountId: null == accountId ? _self.accountId : accountId // ignore: cast_nullable_to_non_nullable
as String,state: null == state ? _self.state : state // ignore: cast_nullable_to_non_nullable
as OrchestrationTaskState,revision: null == revision ? _self.revision : revision // ignore: cast_nullable_to_non_nullable
as int,summary: freezed == summary ? _self.summary : summary // ignore: cast_nullable_to_non_nullable
as String?,activeForm: freezed == activeForm ? _self.activeForm : activeForm // ignore: cast_nullable_to_non_nullable
as AdaptiveFormSchema?,
  ));
}

/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$AdaptiveFormSchemaCopyWith<$Res>? get activeForm {
    if (_self.activeForm == null) {
    return null;
  }

  return $AdaptiveFormSchemaCopyWith<$Res>(_self.activeForm!, (value) {
    return _then(_self.copyWith(activeForm: value));
  });
}
}

/// @nodoc
mixin _$SseEventEnvelope {

 String get id; String get event; String get data;
/// Create a copy of SseEventEnvelope
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$SseEventEnvelopeCopyWith<SseEventEnvelope> get copyWith => _$SseEventEnvelopeCopyWithImpl<SseEventEnvelope>(this as SseEventEnvelope, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as SseEventEnvelope;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is SseEventEnvelope&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.event, _this.event) || other.event == _this.event)&&(identical(other.data, _this.data) || other.data == _this.data));
}


@override
int get hashCode {
  final _this = this as SseEventEnvelope;
  return Object.hash(runtimeType,_this.id,_this.event,_this.data);
}

@override
String toString() {
  final _this = this as SseEventEnvelope;
  return 'SseEventEnvelope(id: ${_this.id}, event: ${_this.event}, data: ${_this.data})';
}


}

/// @nodoc
abstract mixin class $SseEventEnvelopeCopyWith<$Res>  {
  factory $SseEventEnvelopeCopyWith(SseEventEnvelope value, $Res Function(SseEventEnvelope) _then) = _$SseEventEnvelopeCopyWithImpl;
@useResult
$Res call({
 String id, String event, String data
});




}
/// @nodoc
class _$SseEventEnvelopeCopyWithImpl<$Res>
    implements $SseEventEnvelopeCopyWith<$Res> {
  _$SseEventEnvelopeCopyWithImpl(this._self, this._then);

  final SseEventEnvelope _self;
  final $Res Function(SseEventEnvelope) _then;

/// Create a copy of SseEventEnvelope
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? event = null,Object? data = null,}) {
  return _then(SseEventEnvelope(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,event: null == event ? _self.event : event // ignore: cast_nullable_to_non_nullable
as String,data: null == data ? _self.data : data // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [SseEventEnvelope].
extension SseEventEnvelopePatterns on SseEventEnvelope {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _SseEventEnvelope value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _SseEventEnvelope() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _SseEventEnvelope value)  $default,){
final _that = this;
switch (_that) {
case _SseEventEnvelope():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _SseEventEnvelope value)?  $default,){
final _that = this;
switch (_that) {
case _SseEventEnvelope() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String event,  String data)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _SseEventEnvelope() when $default != null:
return $default(_that.id,_that.event,_that.data);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String event,  String data)  $default,) {final _that = this;
switch (_that) {
case _SseEventEnvelope():
return $default(_that.id,_that.event,_that.data);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String event,  String data)?  $default,) {final _that = this;
switch (_that) {
case _SseEventEnvelope() when $default != null:
return $default(_that.id,_that.event,_that.data);case _:
  return null;

}
}

}

/// @nodoc


class _SseEventEnvelope implements SseEventEnvelope {
  const _SseEventEnvelope({required this.id, required this.event, required this.data});


@override final  String id;
@override final  String event;
@override final  String data;

/// Create a copy of SseEventEnvelope
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$SseEventEnvelopeCopyWith<_SseEventEnvelope> get copyWith => __$SseEventEnvelopeCopyWithImpl<_SseEventEnvelope>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _SseEventEnvelope&&(identical(other.id, id) || other.id == id)&&(identical(other.event, event) || other.event == event)&&(identical(other.data, data) || other.data == data));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,event,data);
}

@override
String toString() {
    return 'SseEventEnvelope(id: $id, event: $event, data: $data)';
}


}

/// @nodoc
abstract mixin class _$SseEventEnvelopeCopyWith<$Res> implements $SseEventEnvelopeCopyWith<$Res> {
  factory _$SseEventEnvelopeCopyWith(_SseEventEnvelope value, $Res Function(_SseEventEnvelope) _then) = __$SseEventEnvelopeCopyWithImpl;
@override @useResult
$Res call({
 String id, String event, String data
});




}
/// @nodoc
class __$SseEventEnvelopeCopyWithImpl<$Res>
    implements _$SseEventEnvelopeCopyWith<$Res> {
  __$SseEventEnvelopeCopyWithImpl(this._self, this._then);

  final _SseEventEnvelope _self;
  final $Res Function(_SseEventEnvelope) _then;

/// Create a copy of SseEventEnvelope
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? event = null,Object? data = null,}) {
  return _then(_SseEventEnvelope(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,event: null == event ? _self.event : event // ignore: cast_nullable_to_non_nullable
as String,data: null == data ? _self.data : data // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$OnboardingCareerGoal {

 String? get targetRole;@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? get level; String? get location;
/// Create a copy of OnboardingCareerGoal
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$OnboardingCareerGoalCopyWith<OnboardingCareerGoal> get copyWith => _$OnboardingCareerGoalCopyWithImpl<OnboardingCareerGoal>(this as OnboardingCareerGoal, _$identity);

  /// Serializes this OnboardingCareerGoal to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as OnboardingCareerGoal;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is OnboardingCareerGoal&&(identical(other.targetRole, _this.targetRole) || other.targetRole == _this.targetRole)&&(identical(other.level, _this.level) || other.level == _this.level)&&(identical(other.location, _this.location) || other.location == _this.location));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as OnboardingCareerGoal;
  return Object.hash(runtimeType,_this.targetRole,_this.level,_this.location);
}

@override
String toString() {
  final _this = this as OnboardingCareerGoal;
  return 'OnboardingCareerGoal(targetRole: ${_this.targetRole}, level: ${_this.level}, location: ${_this.location})';
}


}

/// @nodoc
abstract mixin class $OnboardingCareerGoalCopyWith<$Res>  {
  factory $OnboardingCareerGoalCopyWith(OnboardingCareerGoal value, $Res Function(OnboardingCareerGoal) _then) = _$OnboardingCareerGoalCopyWithImpl;
@useResult
$Res call({
 String? targetRole,@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level, String? location
});




}
/// @nodoc
class _$OnboardingCareerGoalCopyWithImpl<$Res>
    implements $OnboardingCareerGoalCopyWith<$Res> {
  _$OnboardingCareerGoalCopyWithImpl(this._self, this._then);

  final OnboardingCareerGoal _self;
  final $Res Function(OnboardingCareerGoal) _then;

/// Create a copy of OnboardingCareerGoal
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? targetRole = freezed,Object? level = freezed,Object? location = freezed,}) {
  return _then(OnboardingCareerGoal(
targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [OnboardingCareerGoal].
extension OnboardingCareerGoalPatterns on OnboardingCareerGoal {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _OnboardingCareerGoal value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _OnboardingCareerGoal() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _OnboardingCareerGoal value)  $default,){
final _that = this;
switch (_that) {
case _OnboardingCareerGoal():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _OnboardingCareerGoal value)?  $default,){
final _that = this;
switch (_that) {
case _OnboardingCareerGoal() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String? targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? location)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _OnboardingCareerGoal() when $default != null:
return $default(_that.targetRole,_that.level,_that.location);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String? targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? location)  $default,) {final _that = this;
switch (_that) {
case _OnboardingCareerGoal():
return $default(_that.targetRole,_that.level,_that.location);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String? targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? location)?  $default,) {final _that = this;
switch (_that) {
case _OnboardingCareerGoal() when $default != null:
return $default(_that.targetRole,_that.level,_that.location);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _OnboardingCareerGoal implements OnboardingCareerGoal {
  const _OnboardingCareerGoal({this.targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown) this.level, this.location});
  factory _OnboardingCareerGoal.fromJson(Map<String, dynamic> json) => _$OnboardingCareerGoalFromJson(json);

@override final  String? targetRole;
@override@JsonKey(unknownEnumValue: CareerLevel.unknown) final  CareerLevel? level;
@override final  String? location;

/// Create a copy of OnboardingCareerGoal
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$OnboardingCareerGoalCopyWith<_OnboardingCareerGoal> get copyWith => __$OnboardingCareerGoalCopyWithImpl<_OnboardingCareerGoal>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$OnboardingCareerGoalToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _OnboardingCareerGoal&&(identical(other.targetRole, targetRole) || other.targetRole == targetRole)&&(identical(other.level, level) || other.level == level)&&(identical(other.location, location) || other.location == location));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,targetRole,level,location);
}

@override
String toString() {
    return 'OnboardingCareerGoal(targetRole: $targetRole, level: $level, location: $location)';
}


}

/// @nodoc
abstract mixin class _$OnboardingCareerGoalCopyWith<$Res> implements $OnboardingCareerGoalCopyWith<$Res> {
  factory _$OnboardingCareerGoalCopyWith(_OnboardingCareerGoal value, $Res Function(_OnboardingCareerGoal) _then) = __$OnboardingCareerGoalCopyWithImpl;
@override @useResult
$Res call({
 String? targetRole,@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level, String? location
});




}
/// @nodoc
class __$OnboardingCareerGoalCopyWithImpl<$Res>
    implements _$OnboardingCareerGoalCopyWith<$Res> {
  __$OnboardingCareerGoalCopyWithImpl(this._self, this._then);

  final _OnboardingCareerGoal _self;
  final $Res Function(_OnboardingCareerGoal) _then;

/// Create a copy of OnboardingCareerGoal
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? targetRole = freezed,Object? level = freezed,Object? location = freezed,}) {
  return _then(_OnboardingCareerGoal(
targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$OnboardingCareerContext {

 List<String> get skills; String? get summaryNote;
/// Create a copy of OnboardingCareerContext
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$OnboardingCareerContextCopyWith<OnboardingCareerContext> get copyWith => _$OnboardingCareerContextCopyWithImpl<OnboardingCareerContext>(this as OnboardingCareerContext, _$identity);

  /// Serializes this OnboardingCareerContext to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as OnboardingCareerContext;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is OnboardingCareerContext&&const DeepCollectionEquality().equals(other.skills, _this.skills)&&(identical(other.summaryNote, _this.summaryNote) || other.summaryNote == _this.summaryNote));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as OnboardingCareerContext;
  return Object.hash(runtimeType,const DeepCollectionEquality().hash(_this.skills),_this.summaryNote);
}

@override
String toString() {
  final _this = this as OnboardingCareerContext;
  return 'OnboardingCareerContext(skills: ${_this.skills}, summaryNote: ${_this.summaryNote})';
}


}

/// @nodoc
abstract mixin class $OnboardingCareerContextCopyWith<$Res>  {
  factory $OnboardingCareerContextCopyWith(OnboardingCareerContext value, $Res Function(OnboardingCareerContext) _then) = _$OnboardingCareerContextCopyWithImpl;
@useResult
$Res call({
 List<String> skills, String? summaryNote
});




}
/// @nodoc
class _$OnboardingCareerContextCopyWithImpl<$Res>
    implements $OnboardingCareerContextCopyWith<$Res> {
  _$OnboardingCareerContextCopyWithImpl(this._self, this._then);

  final OnboardingCareerContext _self;
  final $Res Function(OnboardingCareerContext) _then;

/// Create a copy of OnboardingCareerContext
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? skills = null,Object? summaryNote = freezed,}) {
  return _then(OnboardingCareerContext(
skills: null == skills ? _self.skills : skills // ignore: cast_nullable_to_non_nullable
as List<String>,summaryNote: freezed == summaryNote ? _self.summaryNote : summaryNote // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [OnboardingCareerContext].
extension OnboardingCareerContextPatterns on OnboardingCareerContext {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _OnboardingCareerContext value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _OnboardingCareerContext() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _OnboardingCareerContext value)  $default,){
final _that = this;
switch (_that) {
case _OnboardingCareerContext():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _OnboardingCareerContext value)?  $default,){
final _that = this;
switch (_that) {
case _OnboardingCareerContext() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( List<String> skills,  String? summaryNote)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _OnboardingCareerContext() when $default != null:
return $default(_that.skills,_that.summaryNote);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( List<String> skills,  String? summaryNote)  $default,) {final _that = this;
switch (_that) {
case _OnboardingCareerContext():
return $default(_that.skills,_that.summaryNote);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( List<String> skills,  String? summaryNote)?  $default,) {final _that = this;
switch (_that) {
case _OnboardingCareerContext() when $default != null:
return $default(_that.skills,_that.summaryNote);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _OnboardingCareerContext implements OnboardingCareerContext {
  const _OnboardingCareerContext({ List<String> skills = const <String>[], this.summaryNote}): _skills = skills;
  factory _OnboardingCareerContext.fromJson(Map<String, dynamic> json) => _$OnboardingCareerContextFromJson(json);

 final  List<String> _skills;
@override@JsonKey() List<String> get skills {
  if (_skills is EqualUnmodifiableListView) return _skills;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_skills);
}

@override final  String? summaryNote;

/// Create a copy of OnboardingCareerContext
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$OnboardingCareerContextCopyWith<_OnboardingCareerContext> get copyWith => __$OnboardingCareerContextCopyWithImpl<_OnboardingCareerContext>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$OnboardingCareerContextToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _OnboardingCareerContext&&const DeepCollectionEquality().equals(other.skills, _skills)&&(identical(other.summaryNote, summaryNote) || other.summaryNote == summaryNote));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,const DeepCollectionEquality().hash(_skills),summaryNote);
}

@override
String toString() {
    return 'OnboardingCareerContext(skills: $skills, summaryNote: $summaryNote)';
}


}

/// @nodoc
abstract mixin class _$OnboardingCareerContextCopyWith<$Res> implements $OnboardingCareerContextCopyWith<$Res> {
  factory _$OnboardingCareerContextCopyWith(_OnboardingCareerContext value, $Res Function(_OnboardingCareerContext) _then) = __$OnboardingCareerContextCopyWithImpl;
@override @useResult
$Res call({
 List<String> skills, String? summaryNote
});




}
/// @nodoc
class __$OnboardingCareerContextCopyWithImpl<$Res>
    implements _$OnboardingCareerContextCopyWith<$Res> {
  __$OnboardingCareerContextCopyWithImpl(this._self, this._then);

  final _OnboardingCareerContext _self;
  final $Res Function(_OnboardingCareerContext) _then;

/// Create a copy of OnboardingCareerContext
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? skills = null,Object? summaryNote = freezed,}) {
  return _then(_OnboardingCareerContext(
skills: null == skills ? _self._skills : skills // ignore: cast_nullable_to_non_nullable
as List<String>,summaryNote: freezed == summaryNote ? _self.summaryNote : summaryNote // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$OnboardingAgentDraft {

 String? get targetRole; String? get location;@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? get level; String? get preferredDailyTime; bool get scheduleConsentDraft;
/// Create a copy of OnboardingAgentDraft
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$OnboardingAgentDraftCopyWith<OnboardingAgentDraft> get copyWith => _$OnboardingAgentDraftCopyWithImpl<OnboardingAgentDraft>(this as OnboardingAgentDraft, _$identity);

  /// Serializes this OnboardingAgentDraft to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as OnboardingAgentDraft;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is OnboardingAgentDraft&&(identical(other.targetRole, _this.targetRole) || other.targetRole == _this.targetRole)&&(identical(other.location, _this.location) || other.location == _this.location)&&(identical(other.level, _this.level) || other.level == _this.level)&&(identical(other.preferredDailyTime, _this.preferredDailyTime) || other.preferredDailyTime == _this.preferredDailyTime)&&(identical(other.scheduleConsentDraft, _this.scheduleConsentDraft) || other.scheduleConsentDraft == _this.scheduleConsentDraft));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as OnboardingAgentDraft;
  return Object.hash(runtimeType,_this.targetRole,_this.location,_this.level,_this.preferredDailyTime,_this.scheduleConsentDraft);
}

@override
String toString() {
  final _this = this as OnboardingAgentDraft;
  return 'OnboardingAgentDraft(targetRole: ${_this.targetRole}, location: ${_this.location}, level: ${_this.level}, preferredDailyTime: ${_this.preferredDailyTime}, scheduleConsentDraft: ${_this.scheduleConsentDraft})';
}


}

/// @nodoc
abstract mixin class $OnboardingAgentDraftCopyWith<$Res>  {
  factory $OnboardingAgentDraftCopyWith(OnboardingAgentDraft value, $Res Function(OnboardingAgentDraft) _then) = _$OnboardingAgentDraftCopyWithImpl;
@useResult
$Res call({
 String? targetRole, String? location,@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level, String? preferredDailyTime, bool scheduleConsentDraft
});




}
/// @nodoc
class _$OnboardingAgentDraftCopyWithImpl<$Res>
    implements $OnboardingAgentDraftCopyWith<$Res> {
  _$OnboardingAgentDraftCopyWithImpl(this._self, this._then);

  final OnboardingAgentDraft _self;
  final $Res Function(OnboardingAgentDraft) _then;

/// Create a copy of OnboardingAgentDraft
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? targetRole = freezed,Object? location = freezed,Object? level = freezed,Object? preferredDailyTime = freezed,Object? scheduleConsentDraft = null,}) {
  return _then(OnboardingAgentDraft(
targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,preferredDailyTime: freezed == preferredDailyTime ? _self.preferredDailyTime : preferredDailyTime // ignore: cast_nullable_to_non_nullable
as String?,scheduleConsentDraft: null == scheduleConsentDraft ? _self.scheduleConsentDraft : scheduleConsentDraft // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [OnboardingAgentDraft].
extension OnboardingAgentDraftPatterns on OnboardingAgentDraft {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _OnboardingAgentDraft value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _OnboardingAgentDraft() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _OnboardingAgentDraft value)  $default,){
final _that = this;
switch (_that) {
case _OnboardingAgentDraft():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _OnboardingAgentDraft value)?  $default,){
final _that = this;
switch (_that) {
case _OnboardingAgentDraft() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String? targetRole,  String? location, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? preferredDailyTime,  bool scheduleConsentDraft)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _OnboardingAgentDraft() when $default != null:
return $default(_that.targetRole,_that.location,_that.level,_that.preferredDailyTime,_that.scheduleConsentDraft);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String? targetRole,  String? location, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? preferredDailyTime,  bool scheduleConsentDraft)  $default,) {final _that = this;
switch (_that) {
case _OnboardingAgentDraft():
return $default(_that.targetRole,_that.location,_that.level,_that.preferredDailyTime,_that.scheduleConsentDraft);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String? targetRole,  String? location, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? preferredDailyTime,  bool scheduleConsentDraft)?  $default,) {final _that = this;
switch (_that) {
case _OnboardingAgentDraft() when $default != null:
return $default(_that.targetRole,_that.location,_that.level,_that.preferredDailyTime,_that.scheduleConsentDraft);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _OnboardingAgentDraft implements OnboardingAgentDraft {
  const _OnboardingAgentDraft({this.targetRole, this.location, @JsonKey(unknownEnumValue: CareerLevel.unknown) this.level, this.preferredDailyTime, this.scheduleConsentDraft = false});
  factory _OnboardingAgentDraft.fromJson(Map<String, dynamic> json) => _$OnboardingAgentDraftFromJson(json);

@override final  String? targetRole;
@override final  String? location;
@override@JsonKey(unknownEnumValue: CareerLevel.unknown) final  CareerLevel? level;
@override final  String? preferredDailyTime;
@override@JsonKey() final  bool scheduleConsentDraft;

/// Create a copy of OnboardingAgentDraft
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$OnboardingAgentDraftCopyWith<_OnboardingAgentDraft> get copyWith => __$OnboardingAgentDraftCopyWithImpl<_OnboardingAgentDraft>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$OnboardingAgentDraftToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _OnboardingAgentDraft&&(identical(other.targetRole, targetRole) || other.targetRole == targetRole)&&(identical(other.location, location) || other.location == location)&&(identical(other.level, level) || other.level == level)&&(identical(other.preferredDailyTime, preferredDailyTime) || other.preferredDailyTime == preferredDailyTime)&&(identical(other.scheduleConsentDraft, scheduleConsentDraft) || other.scheduleConsentDraft == scheduleConsentDraft));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,targetRole,location,level,preferredDailyTime,scheduleConsentDraft);
}

@override
String toString() {
    return 'OnboardingAgentDraft(targetRole: $targetRole, location: $location, level: $level, preferredDailyTime: $preferredDailyTime, scheduleConsentDraft: $scheduleConsentDraft)';
}


}

/// @nodoc
abstract mixin class _$OnboardingAgentDraftCopyWith<$Res> implements $OnboardingAgentDraftCopyWith<$Res> {
  factory _$OnboardingAgentDraftCopyWith(_OnboardingAgentDraft value, $Res Function(_OnboardingAgentDraft) _then) = __$OnboardingAgentDraftCopyWithImpl;
@override @useResult
$Res call({
 String? targetRole, String? location,@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level, String? preferredDailyTime, bool scheduleConsentDraft
});




}
/// @nodoc
class __$OnboardingAgentDraftCopyWithImpl<$Res>
    implements _$OnboardingAgentDraftCopyWith<$Res> {
  __$OnboardingAgentDraftCopyWithImpl(this._self, this._then);

  final _OnboardingAgentDraft _self;
  final $Res Function(_OnboardingAgentDraft) _then;

/// Create a copy of OnboardingAgentDraft
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? targetRole = freezed,Object? location = freezed,Object? level = freezed,Object? preferredDailyTime = freezed,Object? scheduleConsentDraft = null,}) {
  return _then(_OnboardingAgentDraft(
targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,preferredDailyTime: freezed == preferredDailyTime ? _self.preferredDailyTime : preferredDailyTime // ignore: cast_nullable_to_non_nullable
as String?,scheduleConsentDraft: null == scheduleConsentDraft ? _self.scheduleConsentDraft : scheduleConsentDraft // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}


/// @nodoc
mixin _$OnboardingStateView {

@JsonKey(unknownEnumValue: OnboardingStep.unknown) OnboardingStep get currentStep; bool get isCompleted; String? get completedAt;@JsonKey(unknownEnumValue: OnboardingStep.unknown) List<OnboardingStep> get skippedSteps; OnboardingCareerGoal? get careerGoal; OnboardingCareerContext? get careerContext; OnboardingAgentDraft? get agentDraft;@JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown) NotificationOnboardingChoice get notificationChoice; int get version; String? get updatedAt;
/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$OnboardingStateViewCopyWith<OnboardingStateView> get copyWith => _$OnboardingStateViewCopyWithImpl<OnboardingStateView>(this as OnboardingStateView, _$identity);

  /// Serializes this OnboardingStateView to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as OnboardingStateView;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is OnboardingStateView&&(identical(other.currentStep, _this.currentStep) || other.currentStep == _this.currentStep)&&(identical(other.isCompleted, _this.isCompleted) || other.isCompleted == _this.isCompleted)&&(identical(other.completedAt, _this.completedAt) || other.completedAt == _this.completedAt)&&const DeepCollectionEquality().equals(other.skippedSteps, _this.skippedSteps)&&(identical(other.careerGoal, _this.careerGoal) || other.careerGoal == _this.careerGoal)&&(identical(other.careerContext, _this.careerContext) || other.careerContext == _this.careerContext)&&(identical(other.agentDraft, _this.agentDraft) || other.agentDraft == _this.agentDraft)&&(identical(other.notificationChoice, _this.notificationChoice) || other.notificationChoice == _this.notificationChoice)&&(identical(other.version, _this.version) || other.version == _this.version)&&(identical(other.updatedAt, _this.updatedAt) || other.updatedAt == _this.updatedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as OnboardingStateView;
  return Object.hash(runtimeType,_this.currentStep,_this.isCompleted,_this.completedAt,const DeepCollectionEquality().hash(_this.skippedSteps),_this.careerGoal,_this.careerContext,_this.agentDraft,_this.notificationChoice,_this.version,_this.updatedAt);
}

@override
String toString() {
  final _this = this as OnboardingStateView;
  return 'OnboardingStateView(currentStep: ${_this.currentStep}, isCompleted: ${_this.isCompleted}, completedAt: ${_this.completedAt}, skippedSteps: ${_this.skippedSteps}, careerGoal: ${_this.careerGoal}, careerContext: ${_this.careerContext}, agentDraft: ${_this.agentDraft}, notificationChoice: ${_this.notificationChoice}, version: ${_this.version}, updatedAt: ${_this.updatedAt})';
}


}

/// @nodoc
abstract mixin class $OnboardingStateViewCopyWith<$Res>  {
  factory $OnboardingStateViewCopyWith(OnboardingStateView value, $Res Function(OnboardingStateView) _then) = _$OnboardingStateViewCopyWithImpl;
@useResult
$Res call({
@JsonKey(unknownEnumValue: OnboardingStep.unknown) OnboardingStep currentStep, bool isCompleted, String? completedAt,@JsonKey(unknownEnumValue: OnboardingStep.unknown) List<OnboardingStep> skippedSteps, OnboardingCareerGoal? careerGoal, OnboardingCareerContext? careerContext, OnboardingAgentDraft? agentDraft,@JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown) NotificationOnboardingChoice notificationChoice, int version, String? updatedAt
});


$OnboardingCareerGoalCopyWith<$Res>? get careerGoal;$OnboardingCareerContextCopyWith<$Res>? get careerContext;$OnboardingAgentDraftCopyWith<$Res>? get agentDraft;

}
/// @nodoc
class _$OnboardingStateViewCopyWithImpl<$Res>
    implements $OnboardingStateViewCopyWith<$Res> {
  _$OnboardingStateViewCopyWithImpl(this._self, this._then);

  final OnboardingStateView _self;
  final $Res Function(OnboardingStateView) _then;

/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? currentStep = null,Object? isCompleted = null,Object? completedAt = freezed,Object? skippedSteps = null,Object? careerGoal = freezed,Object? careerContext = freezed,Object? agentDraft = freezed,Object? notificationChoice = null,Object? version = null,Object? updatedAt = freezed,}) {
  return _then(OnboardingStateView(
currentStep: null == currentStep ? _self.currentStep : currentStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep,isCompleted: null == isCompleted ? _self.isCompleted : isCompleted // ignore: cast_nullable_to_non_nullable
as bool,completedAt: freezed == completedAt ? _self.completedAt : completedAt // ignore: cast_nullable_to_non_nullable
as String?,skippedSteps: null == skippedSteps ? _self.skippedSteps : skippedSteps // ignore: cast_nullable_to_non_nullable
as List<OnboardingStep>,careerGoal: freezed == careerGoal ? _self.careerGoal : careerGoal // ignore: cast_nullable_to_non_nullable
as OnboardingCareerGoal?,careerContext: freezed == careerContext ? _self.careerContext : careerContext // ignore: cast_nullable_to_non_nullable
as OnboardingCareerContext?,agentDraft: freezed == agentDraft ? _self.agentDraft : agentDraft // ignore: cast_nullable_to_non_nullable
as OnboardingAgentDraft?,notificationChoice: null == notificationChoice ? _self.notificationChoice : notificationChoice // ignore: cast_nullable_to_non_nullable
as NotificationOnboardingChoice,version: null == version ? _self.version : version // ignore: cast_nullable_to_non_nullable
as int,updatedAt: freezed == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}
/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerGoalCopyWith<$Res>? get careerGoal {
    if (_self.careerGoal == null) {
    return null;
  }

  return $OnboardingCareerGoalCopyWith<$Res>(_self.careerGoal!, (value) {
    return _then(_self.copyWith(careerGoal: value));
  });
}/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerContextCopyWith<$Res>? get careerContext {
    if (_self.careerContext == null) {
    return null;
  }

  return $OnboardingCareerContextCopyWith<$Res>(_self.careerContext!, (value) {
    return _then(_self.copyWith(careerContext: value));
  });
}/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingAgentDraftCopyWith<$Res>? get agentDraft {
    if (_self.agentDraft == null) {
    return null;
  }

  return $OnboardingAgentDraftCopyWith<$Res>(_self.agentDraft!, (value) {
    return _then(_self.copyWith(agentDraft: value));
  });
}
}


/// Adds pattern-matching-related methods to [OnboardingStateView].
extension OnboardingStateViewPatterns on OnboardingStateView {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _OnboardingStateView value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _OnboardingStateView() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _OnboardingStateView value)  $default,){
final _that = this;
switch (_that) {
case _OnboardingStateView():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _OnboardingStateView value)?  $default,){
final _that = this;
switch (_that) {
case _OnboardingStateView() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function(@JsonKey(unknownEnumValue: OnboardingStep.unknown)  OnboardingStep currentStep,  bool isCompleted,  String? completedAt, @JsonKey(unknownEnumValue: OnboardingStep.unknown)  List<OnboardingStep> skippedSteps,  OnboardingCareerGoal? careerGoal,  OnboardingCareerContext? careerContext,  OnboardingAgentDraft? agentDraft, @JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown)  NotificationOnboardingChoice notificationChoice,  int version,  String? updatedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _OnboardingStateView() when $default != null:
return $default(_that.currentStep,_that.isCompleted,_that.completedAt,_that.skippedSteps,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.version,_that.updatedAt);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function(@JsonKey(unknownEnumValue: OnboardingStep.unknown)  OnboardingStep currentStep,  bool isCompleted,  String? completedAt, @JsonKey(unknownEnumValue: OnboardingStep.unknown)  List<OnboardingStep> skippedSteps,  OnboardingCareerGoal? careerGoal,  OnboardingCareerContext? careerContext,  OnboardingAgentDraft? agentDraft, @JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown)  NotificationOnboardingChoice notificationChoice,  int version,  String? updatedAt)  $default,) {final _that = this;
switch (_that) {
case _OnboardingStateView():
return $default(_that.currentStep,_that.isCompleted,_that.completedAt,_that.skippedSteps,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.version,_that.updatedAt);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function(@JsonKey(unknownEnumValue: OnboardingStep.unknown)  OnboardingStep currentStep,  bool isCompleted,  String? completedAt, @JsonKey(unknownEnumValue: OnboardingStep.unknown)  List<OnboardingStep> skippedSteps,  OnboardingCareerGoal? careerGoal,  OnboardingCareerContext? careerContext,  OnboardingAgentDraft? agentDraft, @JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown)  NotificationOnboardingChoice notificationChoice,  int version,  String? updatedAt)?  $default,) {final _that = this;
switch (_that) {
case _OnboardingStateView() when $default != null:
return $default(_that.currentStep,_that.isCompleted,_that.completedAt,_that.skippedSteps,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.version,_that.updatedAt);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _OnboardingStateView implements OnboardingStateView {
  const _OnboardingStateView({@JsonKey(unknownEnumValue: OnboardingStep.unknown) required this.currentStep, required this.isCompleted, this.completedAt, @JsonKey(unknownEnumValue: OnboardingStep.unknown)  List<OnboardingStep> skippedSteps = const <OnboardingStep>[], this.careerGoal, this.careerContext, this.agentDraft, @JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown) this.notificationChoice = NotificationOnboardingChoice.unset, this.version = 0, this.updatedAt}): _skippedSteps = skippedSteps;
  factory _OnboardingStateView.fromJson(Map<String, dynamic> json) => _$OnboardingStateViewFromJson(json);

@override@JsonKey(unknownEnumValue: OnboardingStep.unknown) final  OnboardingStep currentStep;
@override final  bool isCompleted;
@override final  String? completedAt;
 final  List<OnboardingStep> _skippedSteps;
@override@JsonKey(unknownEnumValue: OnboardingStep.unknown) List<OnboardingStep> get skippedSteps {
  if (_skippedSteps is EqualUnmodifiableListView) return _skippedSteps;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_skippedSteps);
}

@override final  OnboardingCareerGoal? careerGoal;
@override final  OnboardingCareerContext? careerContext;
@override final  OnboardingAgentDraft? agentDraft;
@override@JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown) final  NotificationOnboardingChoice notificationChoice;
@override@JsonKey() final  int version;
@override final  String? updatedAt;

/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$OnboardingStateViewCopyWith<_OnboardingStateView> get copyWith => __$OnboardingStateViewCopyWithImpl<_OnboardingStateView>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$OnboardingStateViewToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _OnboardingStateView&&(identical(other.currentStep, currentStep) || other.currentStep == currentStep)&&(identical(other.isCompleted, isCompleted) || other.isCompleted == isCompleted)&&(identical(other.completedAt, completedAt) || other.completedAt == completedAt)&&const DeepCollectionEquality().equals(other.skippedSteps, _skippedSteps)&&(identical(other.careerGoal, careerGoal) || other.careerGoal == careerGoal)&&(identical(other.careerContext, careerContext) || other.careerContext == careerContext)&&(identical(other.agentDraft, agentDraft) || other.agentDraft == agentDraft)&&(identical(other.notificationChoice, notificationChoice) || other.notificationChoice == notificationChoice)&&(identical(other.version, version) || other.version == version)&&(identical(other.updatedAt, updatedAt) || other.updatedAt == updatedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,currentStep,isCompleted,completedAt,const DeepCollectionEquality().hash(_skippedSteps),careerGoal,careerContext,agentDraft,notificationChoice,version,updatedAt);
}

@override
String toString() {
    return 'OnboardingStateView(currentStep: $currentStep, isCompleted: $isCompleted, completedAt: $completedAt, skippedSteps: $skippedSteps, careerGoal: $careerGoal, careerContext: $careerContext, agentDraft: $agentDraft, notificationChoice: $notificationChoice, version: $version, updatedAt: $updatedAt)';
}


}

/// @nodoc
abstract mixin class _$OnboardingStateViewCopyWith<$Res> implements $OnboardingStateViewCopyWith<$Res> {
  factory _$OnboardingStateViewCopyWith(_OnboardingStateView value, $Res Function(_OnboardingStateView) _then) = __$OnboardingStateViewCopyWithImpl;
@override @useResult
$Res call({
@JsonKey(unknownEnumValue: OnboardingStep.unknown) OnboardingStep currentStep, bool isCompleted, String? completedAt,@JsonKey(unknownEnumValue: OnboardingStep.unknown) List<OnboardingStep> skippedSteps, OnboardingCareerGoal? careerGoal, OnboardingCareerContext? careerContext, OnboardingAgentDraft? agentDraft,@JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown) NotificationOnboardingChoice notificationChoice, int version, String? updatedAt
});


@override $OnboardingCareerGoalCopyWith<$Res>? get careerGoal;@override $OnboardingCareerContextCopyWith<$Res>? get careerContext;@override $OnboardingAgentDraftCopyWith<$Res>? get agentDraft;

}
/// @nodoc
class __$OnboardingStateViewCopyWithImpl<$Res>
    implements _$OnboardingStateViewCopyWith<$Res> {
  __$OnboardingStateViewCopyWithImpl(this._self, this._then);

  final _OnboardingStateView _self;
  final $Res Function(_OnboardingStateView) _then;

/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? currentStep = null,Object? isCompleted = null,Object? completedAt = freezed,Object? skippedSteps = null,Object? careerGoal = freezed,Object? careerContext = freezed,Object? agentDraft = freezed,Object? notificationChoice = null,Object? version = null,Object? updatedAt = freezed,}) {
  return _then(_OnboardingStateView(
currentStep: null == currentStep ? _self.currentStep : currentStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep,isCompleted: null == isCompleted ? _self.isCompleted : isCompleted // ignore: cast_nullable_to_non_nullable
as bool,completedAt: freezed == completedAt ? _self.completedAt : completedAt // ignore: cast_nullable_to_non_nullable
as String?,skippedSteps: null == skippedSteps ? _self._skippedSteps : skippedSteps // ignore: cast_nullable_to_non_nullable
as List<OnboardingStep>,careerGoal: freezed == careerGoal ? _self.careerGoal : careerGoal // ignore: cast_nullable_to_non_nullable
as OnboardingCareerGoal?,careerContext: freezed == careerContext ? _self.careerContext : careerContext // ignore: cast_nullable_to_non_nullable
as OnboardingCareerContext?,agentDraft: freezed == agentDraft ? _self.agentDraft : agentDraft // ignore: cast_nullable_to_non_nullable
as OnboardingAgentDraft?,notificationChoice: null == notificationChoice ? _self.notificationChoice : notificationChoice // ignore: cast_nullable_to_non_nullable
as NotificationOnboardingChoice,version: null == version ? _self.version : version // ignore: cast_nullable_to_non_nullable
as int,updatedAt: freezed == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerGoalCopyWith<$Res>? get careerGoal {
    if (_self.careerGoal == null) {
    return null;
  }

  return $OnboardingCareerGoalCopyWith<$Res>(_self.careerGoal!, (value) {
    return _then(_self.copyWith(careerGoal: value));
  });
}/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerContextCopyWith<$Res>? get careerContext {
    if (_self.careerContext == null) {
    return null;
  }

  return $OnboardingCareerContextCopyWith<$Res>(_self.careerContext!, (value) {
    return _then(_self.copyWith(careerContext: value));
  });
}/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingAgentDraftCopyWith<$Res>? get agentDraft {
    if (_self.agentDraft == null) {
    return null;
  }

  return $OnboardingAgentDraftCopyWith<$Res>(_self.agentDraft!, (value) {
    return _then(_self.copyWith(agentDraft: value));
  });
}
}


/// @nodoc
mixin _$PatchOnboardingInput {

 OnboardingStep get nextStep;@JsonKey(includeIfNull: false) OnboardingStep? get markSkippedStep;@JsonKey(includeIfNull: false) OnboardingCareerGoal? get careerGoal;@JsonKey(includeIfNull: false) OnboardingCareerContext? get careerContext;@JsonKey(includeIfNull: false) OnboardingAgentDraft? get agentDraft;@JsonKey(includeIfNull: false) NotificationOnboardingChoice? get notificationChoice;@JsonKey(includeIfNull: false) int? get expectedVersion;
/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PatchOnboardingInputCopyWith<PatchOnboardingInput> get copyWith => _$PatchOnboardingInputCopyWithImpl<PatchOnboardingInput>(this as PatchOnboardingInput, _$identity);

  /// Serializes this PatchOnboardingInput to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PatchOnboardingInput;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PatchOnboardingInput&&(identical(other.nextStep, _this.nextStep) || other.nextStep == _this.nextStep)&&(identical(other.markSkippedStep, _this.markSkippedStep) || other.markSkippedStep == _this.markSkippedStep)&&(identical(other.careerGoal, _this.careerGoal) || other.careerGoal == _this.careerGoal)&&(identical(other.careerContext, _this.careerContext) || other.careerContext == _this.careerContext)&&(identical(other.agentDraft, _this.agentDraft) || other.agentDraft == _this.agentDraft)&&(identical(other.notificationChoice, _this.notificationChoice) || other.notificationChoice == _this.notificationChoice)&&(identical(other.expectedVersion, _this.expectedVersion) || other.expectedVersion == _this.expectedVersion));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PatchOnboardingInput;
  return Object.hash(runtimeType,_this.nextStep,_this.markSkippedStep,_this.careerGoal,_this.careerContext,_this.agentDraft,_this.notificationChoice,_this.expectedVersion);
}

@override
String toString() {
  final _this = this as PatchOnboardingInput;
  return 'PatchOnboardingInput(nextStep: ${_this.nextStep}, markSkippedStep: ${_this.markSkippedStep}, careerGoal: ${_this.careerGoal}, careerContext: ${_this.careerContext}, agentDraft: ${_this.agentDraft}, notificationChoice: ${_this.notificationChoice}, expectedVersion: ${_this.expectedVersion})';
}


}

/// @nodoc
abstract mixin class $PatchOnboardingInputCopyWith<$Res>  {
  factory $PatchOnboardingInputCopyWith(PatchOnboardingInput value, $Res Function(PatchOnboardingInput) _then) = _$PatchOnboardingInputCopyWithImpl;
@useResult
$Res call({
 OnboardingStep nextStep,@JsonKey(includeIfNull: false) OnboardingStep? markSkippedStep,@JsonKey(includeIfNull: false) OnboardingCareerGoal? careerGoal,@JsonKey(includeIfNull: false) OnboardingCareerContext? careerContext,@JsonKey(includeIfNull: false) OnboardingAgentDraft? agentDraft,@JsonKey(includeIfNull: false) NotificationOnboardingChoice? notificationChoice,@JsonKey(includeIfNull: false) int? expectedVersion
});


$OnboardingCareerGoalCopyWith<$Res>? get careerGoal;$OnboardingCareerContextCopyWith<$Res>? get careerContext;$OnboardingAgentDraftCopyWith<$Res>? get agentDraft;

}
/// @nodoc
class _$PatchOnboardingInputCopyWithImpl<$Res>
    implements $PatchOnboardingInputCopyWith<$Res> {
  _$PatchOnboardingInputCopyWithImpl(this._self, this._then);

  final PatchOnboardingInput _self;
  final $Res Function(PatchOnboardingInput) _then;

/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? nextStep = null,Object? markSkippedStep = freezed,Object? careerGoal = freezed,Object? careerContext = freezed,Object? agentDraft = freezed,Object? notificationChoice = freezed,Object? expectedVersion = freezed,}) {
  return _then(PatchOnboardingInput(
nextStep: null == nextStep ? _self.nextStep : nextStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep,markSkippedStep: freezed == markSkippedStep ? _self.markSkippedStep : markSkippedStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep?,careerGoal: freezed == careerGoal ? _self.careerGoal : careerGoal // ignore: cast_nullable_to_non_nullable
as OnboardingCareerGoal?,careerContext: freezed == careerContext ? _self.careerContext : careerContext // ignore: cast_nullable_to_non_nullable
as OnboardingCareerContext?,agentDraft: freezed == agentDraft ? _self.agentDraft : agentDraft // ignore: cast_nullable_to_non_nullable
as OnboardingAgentDraft?,notificationChoice: freezed == notificationChoice ? _self.notificationChoice : notificationChoice // ignore: cast_nullable_to_non_nullable
as NotificationOnboardingChoice?,expectedVersion: freezed == expectedVersion ? _self.expectedVersion : expectedVersion // ignore: cast_nullable_to_non_nullable
as int?,
  ));
}
/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerGoalCopyWith<$Res>? get careerGoal {
    if (_self.careerGoal == null) {
    return null;
  }

  return $OnboardingCareerGoalCopyWith<$Res>(_self.careerGoal!, (value) {
    return _then(_self.copyWith(careerGoal: value));
  });
}/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerContextCopyWith<$Res>? get careerContext {
    if (_self.careerContext == null) {
    return null;
  }

  return $OnboardingCareerContextCopyWith<$Res>(_self.careerContext!, (value) {
    return _then(_self.copyWith(careerContext: value));
  });
}/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingAgentDraftCopyWith<$Res>? get agentDraft {
    if (_self.agentDraft == null) {
    return null;
  }

  return $OnboardingAgentDraftCopyWith<$Res>(_self.agentDraft!, (value) {
    return _then(_self.copyWith(agentDraft: value));
  });
}
}


/// Adds pattern-matching-related methods to [PatchOnboardingInput].
extension PatchOnboardingInputPatterns on PatchOnboardingInput {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PatchOnboardingInput value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PatchOnboardingInput() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PatchOnboardingInput value)  $default,){
final _that = this;
switch (_that) {
case _PatchOnboardingInput():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PatchOnboardingInput value)?  $default,){
final _that = this;
switch (_that) {
case _PatchOnboardingInput() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( OnboardingStep nextStep, @JsonKey(includeIfNull: false)  OnboardingStep? markSkippedStep, @JsonKey(includeIfNull: false)  OnboardingCareerGoal? careerGoal, @JsonKey(includeIfNull: false)  OnboardingCareerContext? careerContext, @JsonKey(includeIfNull: false)  OnboardingAgentDraft? agentDraft, @JsonKey(includeIfNull: false)  NotificationOnboardingChoice? notificationChoice, @JsonKey(includeIfNull: false)  int? expectedVersion)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PatchOnboardingInput() when $default != null:
return $default(_that.nextStep,_that.markSkippedStep,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.expectedVersion);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( OnboardingStep nextStep, @JsonKey(includeIfNull: false)  OnboardingStep? markSkippedStep, @JsonKey(includeIfNull: false)  OnboardingCareerGoal? careerGoal, @JsonKey(includeIfNull: false)  OnboardingCareerContext? careerContext, @JsonKey(includeIfNull: false)  OnboardingAgentDraft? agentDraft, @JsonKey(includeIfNull: false)  NotificationOnboardingChoice? notificationChoice, @JsonKey(includeIfNull: false)  int? expectedVersion)  $default,) {final _that = this;
switch (_that) {
case _PatchOnboardingInput():
return $default(_that.nextStep,_that.markSkippedStep,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.expectedVersion);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( OnboardingStep nextStep, @JsonKey(includeIfNull: false)  OnboardingStep? markSkippedStep, @JsonKey(includeIfNull: false)  OnboardingCareerGoal? careerGoal, @JsonKey(includeIfNull: false)  OnboardingCareerContext? careerContext, @JsonKey(includeIfNull: false)  OnboardingAgentDraft? agentDraft, @JsonKey(includeIfNull: false)  NotificationOnboardingChoice? notificationChoice, @JsonKey(includeIfNull: false)  int? expectedVersion)?  $default,) {final _that = this;
switch (_that) {
case _PatchOnboardingInput() when $default != null:
return $default(_that.nextStep,_that.markSkippedStep,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.expectedVersion);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _PatchOnboardingInput implements PatchOnboardingInput {
  const _PatchOnboardingInput({required this.nextStep, @JsonKey(includeIfNull: false) this.markSkippedStep, @JsonKey(includeIfNull: false) this.careerGoal, @JsonKey(includeIfNull: false) this.careerContext, @JsonKey(includeIfNull: false) this.agentDraft, @JsonKey(includeIfNull: false) this.notificationChoice, @JsonKey(includeIfNull: false) this.expectedVersion});
  factory _PatchOnboardingInput.fromJson(Map<String, dynamic> json) => _$PatchOnboardingInputFromJson(json);

@override final  OnboardingStep nextStep;
@override@JsonKey(includeIfNull: false) final  OnboardingStep? markSkippedStep;
@override@JsonKey(includeIfNull: false) final  OnboardingCareerGoal? careerGoal;
@override@JsonKey(includeIfNull: false) final  OnboardingCareerContext? careerContext;
@override@JsonKey(includeIfNull: false) final  OnboardingAgentDraft? agentDraft;
@override@JsonKey(includeIfNull: false) final  NotificationOnboardingChoice? notificationChoice;
@override@JsonKey(includeIfNull: false) final  int? expectedVersion;

/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PatchOnboardingInputCopyWith<_PatchOnboardingInput> get copyWith => __$PatchOnboardingInputCopyWithImpl<_PatchOnboardingInput>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PatchOnboardingInputToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PatchOnboardingInput&&(identical(other.nextStep, nextStep) || other.nextStep == nextStep)&&(identical(other.markSkippedStep, markSkippedStep) || other.markSkippedStep == markSkippedStep)&&(identical(other.careerGoal, careerGoal) || other.careerGoal == careerGoal)&&(identical(other.careerContext, careerContext) || other.careerContext == careerContext)&&(identical(other.agentDraft, agentDraft) || other.agentDraft == agentDraft)&&(identical(other.notificationChoice, notificationChoice) || other.notificationChoice == notificationChoice)&&(identical(other.expectedVersion, expectedVersion) || other.expectedVersion == expectedVersion));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,nextStep,markSkippedStep,careerGoal,careerContext,agentDraft,notificationChoice,expectedVersion);
}

@override
String toString() {
    return 'PatchOnboardingInput(nextStep: $nextStep, markSkippedStep: $markSkippedStep, careerGoal: $careerGoal, careerContext: $careerContext, agentDraft: $agentDraft, notificationChoice: $notificationChoice, expectedVersion: $expectedVersion)';
}


}

/// @nodoc
abstract mixin class _$PatchOnboardingInputCopyWith<$Res> implements $PatchOnboardingInputCopyWith<$Res> {
  factory _$PatchOnboardingInputCopyWith(_PatchOnboardingInput value, $Res Function(_PatchOnboardingInput) _then) = __$PatchOnboardingInputCopyWithImpl;
@override @useResult
$Res call({
 OnboardingStep nextStep,@JsonKey(includeIfNull: false) OnboardingStep? markSkippedStep,@JsonKey(includeIfNull: false) OnboardingCareerGoal? careerGoal,@JsonKey(includeIfNull: false) OnboardingCareerContext? careerContext,@JsonKey(includeIfNull: false) OnboardingAgentDraft? agentDraft,@JsonKey(includeIfNull: false) NotificationOnboardingChoice? notificationChoice,@JsonKey(includeIfNull: false) int? expectedVersion
});


@override $OnboardingCareerGoalCopyWith<$Res>? get careerGoal;@override $OnboardingCareerContextCopyWith<$Res>? get careerContext;@override $OnboardingAgentDraftCopyWith<$Res>? get agentDraft;

}
/// @nodoc
class __$PatchOnboardingInputCopyWithImpl<$Res>
    implements _$PatchOnboardingInputCopyWith<$Res> {
  __$PatchOnboardingInputCopyWithImpl(this._self, this._then);

  final _PatchOnboardingInput _self;
  final $Res Function(_PatchOnboardingInput) _then;

/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? nextStep = null,Object? markSkippedStep = freezed,Object? careerGoal = freezed,Object? careerContext = freezed,Object? agentDraft = freezed,Object? notificationChoice = freezed,Object? expectedVersion = freezed,}) {
  return _then(_PatchOnboardingInput(
nextStep: null == nextStep ? _self.nextStep : nextStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep,markSkippedStep: freezed == markSkippedStep ? _self.markSkippedStep : markSkippedStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep?,careerGoal: freezed == careerGoal ? _self.careerGoal : careerGoal // ignore: cast_nullable_to_non_nullable
as OnboardingCareerGoal?,careerContext: freezed == careerContext ? _self.careerContext : careerContext // ignore: cast_nullable_to_non_nullable
as OnboardingCareerContext?,agentDraft: freezed == agentDraft ? _self.agentDraft : agentDraft // ignore: cast_nullable_to_non_nullable
as OnboardingAgentDraft?,notificationChoice: freezed == notificationChoice ? _self.notificationChoice : notificationChoice // ignore: cast_nullable_to_non_nullable
as NotificationOnboardingChoice?,expectedVersion: freezed == expectedVersion ? _self.expectedVersion : expectedVersion // ignore: cast_nullable_to_non_nullable
as int?,
  ));
}

/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerGoalCopyWith<$Res>? get careerGoal {
    if (_self.careerGoal == null) {
    return null;
  }

  return $OnboardingCareerGoalCopyWith<$Res>(_self.careerGoal!, (value) {
    return _then(_self.copyWith(careerGoal: value));
  });
}/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerContextCopyWith<$Res>? get careerContext {
    if (_self.careerContext == null) {
    return null;
  }

  return $OnboardingCareerContextCopyWith<$Res>(_self.careerContext!, (value) {
    return _then(_self.copyWith(careerContext: value));
  });
}/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingAgentDraftCopyWith<$Res>? get agentDraft {
    if (_self.agentDraft == null) {
    return null;
  }

  return $OnboardingAgentDraftCopyWith<$Res>(_self.agentDraft!, (value) {
    return _then(_self.copyWith(agentDraft: value));
  });
}
}


/// @nodoc
mixin _$MeProfileResponse {

 String get userId; String get accountId; int get accountEpoch; String get email; bool get emailVerified; String get displayName; String get role; OnboardingStateView get onboarding;
/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$MeProfileResponseCopyWith<MeProfileResponse> get copyWith => _$MeProfileResponseCopyWithImpl<MeProfileResponse>(this as MeProfileResponse, _$identity);

  /// Serializes this MeProfileResponse to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as MeProfileResponse;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is MeProfileResponse&&(identical(other.userId, _this.userId) || other.userId == _this.userId)&&(identical(other.accountId, _this.accountId) || other.accountId == _this.accountId)&&(identical(other.accountEpoch, _this.accountEpoch) || other.accountEpoch == _this.accountEpoch)&&(identical(other.email, _this.email) || other.email == _this.email)&&(identical(other.emailVerified, _this.emailVerified) || other.emailVerified == _this.emailVerified)&&(identical(other.displayName, _this.displayName) || other.displayName == _this.displayName)&&(identical(other.role, _this.role) || other.role == _this.role)&&(identical(other.onboarding, _this.onboarding) || other.onboarding == _this.onboarding));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as MeProfileResponse;
  return Object.hash(runtimeType,_this.userId,_this.accountId,_this.accountEpoch,_this.email,_this.emailVerified,_this.displayName,_this.role,_this.onboarding);
}

@override
String toString() {
  final _this = this as MeProfileResponse;
  return 'MeProfileResponse(userId: ${_this.userId}, accountId: ${_this.accountId}, accountEpoch: ${_this.accountEpoch}, email: ${_this.email}, emailVerified: ${_this.emailVerified}, displayName: ${_this.displayName}, role: ${_this.role}, onboarding: ${_this.onboarding})';
}


}

/// @nodoc
abstract mixin class $MeProfileResponseCopyWith<$Res>  {
  factory $MeProfileResponseCopyWith(MeProfileResponse value, $Res Function(MeProfileResponse) _then) = _$MeProfileResponseCopyWithImpl;
@useResult
$Res call({
 String userId, String accountId, int accountEpoch, String email, bool emailVerified, String displayName, String role, OnboardingStateView onboarding
});


$OnboardingStateViewCopyWith<$Res> get onboarding;

}
/// @nodoc
class _$MeProfileResponseCopyWithImpl<$Res>
    implements $MeProfileResponseCopyWith<$Res> {
  _$MeProfileResponseCopyWithImpl(this._self, this._then);

  final MeProfileResponse _self;
  final $Res Function(MeProfileResponse) _then;

/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? userId = null,Object? accountId = null,Object? accountEpoch = null,Object? email = null,Object? emailVerified = null,Object? displayName = null,Object? role = null,Object? onboarding = null,}) {
  return _then(MeProfileResponse(
userId: null == userId ? _self.userId : userId // ignore: cast_nullable_to_non_nullable
as String,accountId: null == accountId ? _self.accountId : accountId // ignore: cast_nullable_to_non_nullable
as String,accountEpoch: null == accountEpoch ? _self.accountEpoch : accountEpoch // ignore: cast_nullable_to_non_nullable
as int,email: null == email ? _self.email : email // ignore: cast_nullable_to_non_nullable
as String,emailVerified: null == emailVerified ? _self.emailVerified : emailVerified // ignore: cast_nullable_to_non_nullable
as bool,displayName: null == displayName ? _self.displayName : displayName // ignore: cast_nullable_to_non_nullable
as String,role: null == role ? _self.role : role // ignore: cast_nullable_to_non_nullable
as String,onboarding: null == onboarding ? _self.onboarding : onboarding // ignore: cast_nullable_to_non_nullable
as OnboardingStateView,
  ));
}
/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingStateViewCopyWith<$Res> get onboarding {

  return $OnboardingStateViewCopyWith<$Res>(_self.onboarding, (value) {
    return _then(_self.copyWith(onboarding: value));
  });
}
}


/// Adds pattern-matching-related methods to [MeProfileResponse].
extension MeProfileResponsePatterns on MeProfileResponse {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _MeProfileResponse value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _MeProfileResponse() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _MeProfileResponse value)  $default,){
final _that = this;
switch (_that) {
case _MeProfileResponse():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _MeProfileResponse value)?  $default,){
final _that = this;
switch (_that) {
case _MeProfileResponse() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String userId,  String accountId,  int accountEpoch,  String email,  bool emailVerified,  String displayName,  String role,  OnboardingStateView onboarding)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _MeProfileResponse() when $default != null:
return $default(_that.userId,_that.accountId,_that.accountEpoch,_that.email,_that.emailVerified,_that.displayName,_that.role,_that.onboarding);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String userId,  String accountId,  int accountEpoch,  String email,  bool emailVerified,  String displayName,  String role,  OnboardingStateView onboarding)  $default,) {final _that = this;
switch (_that) {
case _MeProfileResponse():
return $default(_that.userId,_that.accountId,_that.accountEpoch,_that.email,_that.emailVerified,_that.displayName,_that.role,_that.onboarding);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String userId,  String accountId,  int accountEpoch,  String email,  bool emailVerified,  String displayName,  String role,  OnboardingStateView onboarding)?  $default,) {final _that = this;
switch (_that) {
case _MeProfileResponse() when $default != null:
return $default(_that.userId,_that.accountId,_that.accountEpoch,_that.email,_that.emailVerified,_that.displayName,_that.role,_that.onboarding);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _MeProfileResponse implements MeProfileResponse {
  const _MeProfileResponse({required this.userId, required this.accountId, required this.accountEpoch, required this.email, required this.emailVerified, required this.displayName, required this.role, required this.onboarding});
  factory _MeProfileResponse.fromJson(Map<String, dynamic> json) => _$MeProfileResponseFromJson(json);

@override final  String userId;
@override final  String accountId;
@override final  int accountEpoch;
@override final  String email;
@override final  bool emailVerified;
@override final  String displayName;
@override final  String role;
@override final  OnboardingStateView onboarding;

/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$MeProfileResponseCopyWith<_MeProfileResponse> get copyWith => __$MeProfileResponseCopyWithImpl<_MeProfileResponse>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$MeProfileResponseToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _MeProfileResponse&&(identical(other.userId, userId) || other.userId == userId)&&(identical(other.accountId, accountId) || other.accountId == accountId)&&(identical(other.accountEpoch, accountEpoch) || other.accountEpoch == accountEpoch)&&(identical(other.email, email) || other.email == email)&&(identical(other.emailVerified, emailVerified) || other.emailVerified == emailVerified)&&(identical(other.displayName, displayName) || other.displayName == displayName)&&(identical(other.role, role) || other.role == role)&&(identical(other.onboarding, onboarding) || other.onboarding == onboarding));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,userId,accountId,accountEpoch,email,emailVerified,displayName,role,onboarding);
}

@override
String toString() {
    return 'MeProfileResponse(userId: $userId, accountId: $accountId, accountEpoch: $accountEpoch, email: $email, emailVerified: $emailVerified, displayName: $displayName, role: $role, onboarding: $onboarding)';
}


}

/// @nodoc
abstract mixin class _$MeProfileResponseCopyWith<$Res> implements $MeProfileResponseCopyWith<$Res> {
  factory _$MeProfileResponseCopyWith(_MeProfileResponse value, $Res Function(_MeProfileResponse) _then) = __$MeProfileResponseCopyWithImpl;
@override @useResult
$Res call({
 String userId, String accountId, int accountEpoch, String email, bool emailVerified, String displayName, String role, OnboardingStateView onboarding
});


@override $OnboardingStateViewCopyWith<$Res> get onboarding;

}
/// @nodoc
class __$MeProfileResponseCopyWithImpl<$Res>
    implements _$MeProfileResponseCopyWith<$Res> {
  __$MeProfileResponseCopyWithImpl(this._self, this._then);

  final _MeProfileResponse _self;
  final $Res Function(_MeProfileResponse) _then;

/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? userId = null,Object? accountId = null,Object? accountEpoch = null,Object? email = null,Object? emailVerified = null,Object? displayName = null,Object? role = null,Object? onboarding = null,}) {
  return _then(_MeProfileResponse(
userId: null == userId ? _self.userId : userId // ignore: cast_nullable_to_non_nullable
as String,accountId: null == accountId ? _self.accountId : accountId // ignore: cast_nullable_to_non_nullable
as String,accountEpoch: null == accountEpoch ? _self.accountEpoch : accountEpoch // ignore: cast_nullable_to_non_nullable
as int,email: null == email ? _self.email : email // ignore: cast_nullable_to_non_nullable
as String,emailVerified: null == emailVerified ? _self.emailVerified : emailVerified // ignore: cast_nullable_to_non_nullable
as bool,displayName: null == displayName ? _self.displayName : displayName // ignore: cast_nullable_to_non_nullable
as String,role: null == role ? _self.role : role // ignore: cast_nullable_to_non_nullable
as String,onboarding: null == onboarding ? _self.onboarding : onboarding // ignore: cast_nullable_to_non_nullable
as OnboardingStateView,
  ));
}

/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingStateViewCopyWith<$Res> get onboarding {

  return $OnboardingStateViewCopyWith<$Res>(_self.onboarding, (value) {
    return _then(_self.copyWith(onboarding: value));
  });
}
}

// dart format on
